import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import https from "node:https";
import { BlockList, isIP } from "node:net";

// Fetching a URL a user typed (their secret iCal link) without opening an SSRF hole:
//   • https only (webcal:// is rewritten to https://), port 443, no user:password@ in the URL
//   • every resolved address is checked against private, loopback, link-local, CGNAT, multicast and reserved ranges —
//     at connect time (custom DNS lookup), so DNS rebinding between "check" and "connect" can't slip through
//   • redirects are followed by hand (max 3) and each hop goes through the same checks
//   • hard limits on time (10 s) and size (2 MB)

const blocked = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(net, bits, "ipv4");
for (const [net, bits] of [
  ["::", 128], ["::1", 128], ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8], ["2001:db8::", 32], ["100::", 64], ["2001::", 32], ["2002::", 16],
] as const) blocked.addSubnet(net, bits, "ipv6");

/** True for any address a user-supplied URL must never reach. */
export function isPrivateIp(ip: string): boolean {
  const v = isIP(ip);
  if (v === 4) return blocked.check(ip, "ipv4");
  if (v !== 6) return true;
  const lower = ip.toLowerCase();
  // IPv4-mapped / NAT64 forms carry an IPv4 address at the end: check that too.
  const m = /^(?:::ffff:(?:0:)?|64:ff9b::)(\d+\.\d+\.\d+\.\d+)$/.exec(lower);
  if (m) return blocked.check(m[1], "ipv4");
  const hex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(lower);
  if (hex) {
    const a = parseInt(hex[1], 16), b = parseInt(hex[2], 16);
    return blocked.check(`${a >> 8}.${a & 255}.${b >> 8}.${b & 255}`, "ipv4");
  }
  if (lower.startsWith("::ffff:") || lower.startsWith("64:ff9b:")) return true;
  return blocked.check(ip, "ipv6");
}

export class UnsafeUrlError extends Error {}

/** Validate and normalise a user-supplied calendar URL. Throws UnsafeUrlError with a short reason. */
export function checkPublicUrl(raw: string): URL {
  let s = raw.trim();
  if (/^webcals?:\/\//i.test(s)) s = s.replace(/^webcals?:/i, "https:");
  let u: URL;
  try { u = new URL(s); } catch { throw new UnsafeUrlError("That doesn't look like a link."); }
  if (u.protocol !== "https:") throw new UnsafeUrlError("Only https:// (or webcal://) links are supported.");
  if (u.username || u.password) throw new UnsafeUrlError("Links with a username or password aren't supported.");
  if (u.port && u.port !== "443") throw new UnsafeUrlError("Only the standard https port is supported.");
  const host = u.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || !host.includes(".") && !isIP(host))
    throw new UnsafeUrlError("That address isn't reachable from the internet.");
  if (isIP(host) && isPrivateIp(host)) throw new UnsafeUrlError("That address isn't reachable from the internet.");
  if (s.length > 2000) throw new UnsafeUrlError("That link is too long.");
  return u;
}

// DNS lookup that refuses private addresses — used by the socket itself, so the checked IP is the one connected to.
function safeLookup(hostname: string, options: object, cb: (err: NodeJS.ErrnoException | null, address: string | LookupAddress[], family?: number) => void) {
  dnsLookup(hostname, { all: true }, (err, addrs) => {
    if (err) return cb(err, "");
    if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) return cb(Object.assign(new Error("blocked address"), { code: "EBLOCKED" }), "");
    if ((options as { all?: boolean }).all) return cb(null, addrs);
    cb(null, addrs[0].address, addrs[0].family);
  });
}

function getOnce(url: URL, maxBytes: number, deadline: number): Promise<{ status: number; location?: string; body?: string }> {
  return new Promise((resolve, reject) => {
    const left = deadline - Date.now();
    if (left <= 0) return reject(new Error("timeout"));
    const req = https.request(url, {
      method: "GET",
      lookup: safeLookup as never,
      headers: { "user-agent": "Festivelle-Calendar/1.0 (+https://festivelle.love)", accept: "text/calendar, text/plain;q=0.8, */*;q=0.1" },
      timeout: left,
    }, (res) => {
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400) { res.resume(); return resolve({ status, location: res.headers.location }); }
      if (status !== 200) { res.resume(); return resolve({ status }); }
      if (Number(res.headers["content-length"] ?? 0) > maxBytes) { res.destroy(); return reject(new Error("too large")); }
      const chunks: Buffer[] = [];
      let size = 0;
      res.on("data", (c: Buffer) => { size += c.length; if (size > maxBytes) { res.destroy(new Error("too large")); return; } chunks.push(c); });
      res.on("end", () => resolve({ status, body: Buffer.concat(chunks).toString("utf8") }));
      res.on("error", reject);
    });
    const timer = setTimeout(() => req.destroy(new Error("timeout")), left);
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", (e) => { clearTimeout(timer); reject(e); });
    req.on("close", () => clearTimeout(timer));
    req.end();
  });
}

/** GET a public https URL as text, within the limits above. Throws on anything unsafe or unsuccessful. */
export async function safeFetchText(raw: string, { maxBytes = 2_000_000, timeoutMs = 10_000, maxRedirects = 3 } = {}): Promise<string> {
  let url = checkPublicUrl(raw);
  const deadline = Date.now() + timeoutMs;
  for (let hop = 0; hop <= maxRedirects; hop++) {
    const r = await getOnce(url, maxBytes, deadline);
    if (r.body != null) return r.body;
    if (r.location) { url = checkPublicUrl(new URL(r.location, url).toString()); continue; }
    throw new Error(`HTTP ${r.status}`);
  }
  throw new Error("too many redirects");
}
