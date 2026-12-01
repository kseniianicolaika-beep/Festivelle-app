// /start and /save are GET links (festivelle.love → hugs.festivelle.love is the same site, so those links run
// straight away). If a request comes from ANY OTHER site, a signed-in visitor first sees a one-click confirm page
// that POSTs back here — so a third-party page can't silently create drafts or save templates in someone's studio.
export const isCrossSite = (req: Request) => req.headers.get("sec-fetch-site") === "cross-site";

/** POSTs must come from our own pages. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  return !!origin && origin === new URL(req.url).origin;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function confirmPage(req: Request, title: string, button: string) {
  const url = new URL(req.url);
  const action = esc(url.pathname + url.search);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Festivelle</title>
<style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#fbf6f1;color:#2b1a1d;font-family:Georgia,serif;padding:24px}main{max-width:420px;text-align:center}h1{font-weight:400;font-size:28px}p{color:#7a6460;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5}button{margin-top:18px;border:0;border-radius:999px;background:#7a1c33;color:#fff;padding:14px 28px;font-size:15px;cursor:pointer}a{display:block;margin-top:14px;color:#7a6460;font-family:Helvetica,Arial,sans-serif;font-size:14px}</style></head>
<body><main><h1>${esc(title)}</h1><p>You followed a link from another website. Continue only if you meant to.</p>
<form method="post" action="${action}"><button type="submit">${esc(button)}</button></form><a href="/studio">Go to my studio instead</a></main></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
