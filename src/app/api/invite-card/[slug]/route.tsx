import { ImageResponse } from "next/og";
import { getWeddingBySlug } from "@/lib/db";
import { isExpired } from "@/lib/commerce";
import { formatDate } from "@/lib/profile";
import { nameParts, occasionLine } from "@/lib/occasions";
import { themeById } from "@/lib/themes";
import { presignRead } from "@/lib/storage";
import { allowAll, clientIp, tooMany } from "@/lib/ratelimit";

// The invitation card as a PNG (800×1000) for e-mails: theme colours, names, occasion line, date, venue and the
// hosts' photo when there is one. Public for published, online celebrations only (it's what guests receive).

// Cormorant Garamond for Latin + Cyrillic (Google Fonts, subset to the card's characters); falls back to the
// built-in font when Google Fonts can't be reached.
async function font(text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&text=${encodeURIComponent(text)}`, { signal: AbortSignal.timeout(4000) })).text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    const r = await fetch(src, { signal: AbortSignal.timeout(4000) });
    return r.ok ? r.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await allowAll([[`card:${clientIp(req)}`, 300, 600]]))) return tooMany();
  let s = slug;
  try { s = decodeURIComponent(slug); } catch { /* already decoded */ }
  const w = await getWeddingBySlug(s);
  if (!w || !w.published || isExpired(w)) return new Response("Not found", { status: 404 });
  const p = w.profile, th = themeById(w.theme);
  const [a, b] = nameParts(p);
  const line = occasionLine(p), date = formatDate(p.date, p.language), place = p.venue || p.city || "";
  const photo = p.heroKey && /\.(jpe?g|png)$/i.test(p.heroKey) ? await presignRead(p.heroKey).catch(() => null) : null;
  const f = await font(`${a}${b}&${line}${date}${place}`);
  const serif = f ? "Card" : undefined;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: th.bg, padding: 36 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: th.surface, border: `2px solid ${th.gold}`, padding: 56, textAlign: "center", color: th.ink, fontFamily: serif }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
          {photo && <img src={photo} width={220} height={220} alt="" style={{ borderRadius: 999, objectFit: "cover", border: `3px solid ${th.gold}`, marginBottom: 36 }} />}
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, textTransform: "uppercase", color: th.muted }}>{line}</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 28, fontSize: b ? 84 : 96, lineHeight: 1.05 }}>
            <span>{a}</span>
            {b && <span style={{ color: th.accent, fontSize: 54, margin: "8px 0" }}>&amp;</span>}
            {b && <span>{b}</span>}
          </div>
          <div style={{ display: "flex", width: 120, height: 2, background: th.gold, margin: "40px 0 30px" }} />
          {date && <div style={{ display: "flex", fontSize: 38 }}>{date}</div>}
          {place && <div style={{ display: "flex", fontSize: 28, color: th.muted, marginTop: 12 }}>{place}</div>}
        </div>
      </div>
    ),
    {
      width: 800,
      height: 1000,
      ...(f ? { fonts: [{ name: "Card", data: f, weight: 500 as const, style: "normal" as const }] } : {}),
      headers: { "cache-control": "public, max-age=3600, s-maxage=86400" },
    },
  );
}
