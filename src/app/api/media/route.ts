import { presignRead } from "@/lib/storage";

// Only raster images are ever streamed from the app's own origin — never SVG/HTML, which could run scripts here.
const RASTER: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", heic: "image/heic" };

// Private bucket → short-lived signed URL. Only wedding/workspace media keys (unguessable ids) are servable.
export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("key") ?? "";
  if (!/^(weddings|workspaces)\/[0-9a-f-]{36}\/[\w.-]+$/.test(key)) return new Response("Not found", { status: 404 });
  const url = await presignRead(key);
  // ?raw=1 streams the bytes same-origin (the photo cropper needs an untainted canvas).
  if (new URL(req.url).searchParams.get("raw") === "1") {
    const type = RASTER[key.split(".").pop()!.toLowerCase()];
    if (!type) return new Response("Not found", { status: 404 });
    const r = await fetch(url);
    if (!r.ok || !r.body) return new Response("Not found", { status: 404 });
    // The content type comes from the file extension we generated, not from what was uploaded.
    return new Response(r.body, {
      headers: {
        "content-type": type,
        "x-content-type-options": "nosniff",
        "content-security-policy": "default-src 'none'; sandbox",
        "cache-control": "private, max-age=300",
      },
    });
  }
  return Response.redirect(url, 302);
}
