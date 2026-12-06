import { sql } from "@/lib/db";
import { requireAdminPage } from "@/lib/admin-guard";
import { AdminNav } from "../AdminNav";

type R = { id: string; email: string; name: string | null; created_at: string; payload: { type?: string; link?: string | null; details?: string | null; lang?: string } };
const LABEL: Record<string, string> = { delete: "Delete", access: "Access / copy", correct: "Correct" };

// Personal-data requests from /privacy-request (inquiries, kind 'contact', payload.topic 'privacy_request').
// Hosts can delete a single guest themselves (Guests → Delete); everything else is answered from here by email.
export default async function PrivacyRequests() {
  const user = await requireAdminPage("/admin/privacy");
  const rows = (await sql`SELECT id, email, name, created_at, payload FROM inquiries
    WHERE kind = 'contact' AND payload->>'topic' = 'privacy_request' ORDER BY created_at DESC LIMIT 200`) as R[];
  return (
    <main className="grain relative min-h-dvh">
      <AdminNav active="privacy" email={user.email} />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-8">
        <h1 className="display text-5xl">Privacy <em className="text-rose">requests</em></h1>
        <p className="mt-3 max-w-2xl text-muted">Delete / access / correct requests from guests and users (form at <code>/privacy-request</code>). Reply by email within 10 working days (152-FZ). For a guest, find the celebration and remove them from its guest list, which also deletes their RSVPs.</p>
        <div className="mt-8 space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="glass rounded-3xl p-5 text-sm">
              <p className="flex flex-wrap items-center justify-between gap-2">
                <span><span className="rounded-full bg-wine px-2.5 py-0.5 text-xs text-[#fbeee6]">{LABEL[r.payload.type ?? ""] ?? r.payload.type}</span> <span className="font-medium">{r.name}</span> · <a className="underline" href={`mailto:${r.email}`}>{r.email}</a> · {(r.payload.lang ?? "en").toUpperCase()}</span>
                <span className="text-muted">{new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })}</span>
              </p>
              {r.payload.link && <p className="mt-1 break-all text-muted">Celebration: {r.payload.link}</p>}
              {r.payload.details && <p className="mt-2 whitespace-pre-wrap">{r.payload.details}</p>}
            </div>
          ))}
          {!rows.length && <p className="py-10 text-center font-display text-2xl italic text-muted">No requests yet.</p>}
        </div>
      </div>
    </main>
  );
}
