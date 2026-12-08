import { sql } from "@/lib/db";

type Sig = { id: string; author_name: string; message: string };

// "Signed by the team": messages left through Festivelle for Slack's "Sign the card" (card_signatures).
// Shown under a greeting card's page only when someone has signed. Only names and messages, never Slack ids.
export async function SignatureWall({ weddingId, lang, bg, ink, accent }: { weddingId: string; lang: string; bg: string; ink: string; accent: string }) {
  const sigs = (await sql`SELECT id, author_name, message FROM card_signatures WHERE wedding_id = ${weddingId} ORDER BY created_at LIMIT 300`.catch(() => [])) as Sig[];
  if (!sigs.length) return null;
  const ru = lang === "ru";
  return (
    <section style={{ background: bg, color: ink }} className="px-6 py-20">
      <div className="mx-auto max-w-4xl">
        <p className="text-center text-xs uppercase tracking-[0.3em]" style={{ color: accent }}>{ru ? "С любовью от всех нас" : "With love from all of us"}</p>
        <h2 className="mt-3 text-center font-display text-4xl italic">{ru ? `${sigs.length} подписей` : `Signed by ${sigs.length}`}</h2>
        <div className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {sigs.map((s, i) => (
            <figure key={s.id} className="mb-5 break-inside-avoid rounded-2xl border bg-white/40 p-5" style={{ borderColor: `${accent}33`, transform: `rotate(${((i % 5) - 2) * 0.4}deg)` }}>
              <blockquote className="whitespace-pre-line font-display text-lg leading-snug">{s.message}</blockquote>
              <figcaption className="mt-3 text-sm" style={{ color: accent }}>— {s.author_name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
