"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createRealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import type { LiveRsvp } from "@/lib/realtime";
import { useUiLang } from "@/components/UiLang";

// Neon Realtime: the RSVP list is a live SQL query — new replies appear the moment a guest submits.
export function LiveRsvps({ weddingId, realtimeUrl }: { weddingId: string; realtimeUrl: string }) {
  const { t } = useUiLang();
  const client = useMemo(() => (realtimeUrl ? createRealtimeClient({ url: realtimeUrl }) : null), [realtimeUrl]);
  const fetchSealed = useCallback(async () => {
    const res = await fetch(`/api/weddings/${weddingId}/live`, { method: "POST" });
    if (!res.ok) throw new Error(t("Could not open live replies", "Не удалось открыть ответы в реальном времени"));
    return (await res.json()) as SealedLiveQuery<LiveRsvp>;
  }, [weddingId, t]);
  const [sealed, setSealed] = useState<SealedLiveQuery<LiveRsvp> | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { fetchSealed().then(setSealed, (e) => setErr(e.message)); }, [fetchSealed]);

  if (!client) return <p className="mt-2 text-sm text-muted">{t("Realtime is not configured.", "Обновления в реальном времени не настроены.")}</p>;
  if (err) return <p className="mt-2 text-sm text-rose">{err}</p>;
  if (!sealed) return <p className="mt-2 text-sm text-muted">{t("Connecting…", "Подключаюсь…")}</p>;
  return (
    <RealtimeProvider client={client}>
      <List sealed={sealed} refresh={fetchSealed} />
    </RealtimeProvider>
  );
}

function List({ sealed, refresh }: { sealed: SealedLiveQuery<LiveRsvp>; refresh: () => Promise<SealedLiveQuery<LiveRsvp>> }) {
  const { t } = useUiLang();
  const { data, status, error } = useLiveQuery(sealed, { refreshQuery: refresh });
  if (status === "error") return <p className="mt-2 text-sm text-rose">{t("Live updates paused:", "Обновления приостановлены:")} {error?.message}</p>;
  if (!data) return <p className="mt-2 text-sm text-muted">{t("Connecting…", "Подключаюсь…")}</p>;
  const yes = data.filter((r) => r.attending).reduce((n, r) => n + Number(r.party_size), 0);
  return (
    <div className="mt-3">
      <p className="flex items-center gap-2 text-sm text-muted"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> {t(`${data.length} replies · ${yes} attending`, `Ответов: ${data.length} · придут: ${yes}`)}</p>
      <ul className="mt-3 divide-y divide-line">
        {data.map((r) => (
          <li key={r.id} className="fade py-3 text-sm">
            <div className="flex justify-between"><span className="font-medium">{r.guest_name}</span><span className={r.attending ? "text-emerald-700" : "text-muted"}>{r.attending ? `${t("Yes", "Да")} · ${r.party_size}` : t("Can’t come", "Не сможет")}</span></div>
            {(r.email || r.phone) && <p className="mt-0.5 text-xs text-muted">{[r.email, r.phone].filter(Boolean).join(" · ")}</p>}
            {r.message && <p className="mt-1 text-muted">“{r.message}”</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
