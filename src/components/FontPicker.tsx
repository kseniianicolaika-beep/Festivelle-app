"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { FONT_PAIRS, fontPairName, isFontPair, type FontPairId } from "@/lib/fonts";

type Opt = { id: FontPairId | ""; label: string; display: string; body: string };

/**
 * Font pairing picker: a listbox whose options are each drawn in their own faces (a native <option> can't be).
 * Keyboard: Enter/Space/↓ opens; ↑/↓/Home/End move; Enter/Space picks; Esc closes; typing jumps by first letter.
 * The popover is portalled with fixed positioning so scrolling toolbars (overflow-x: auto) don't clip it.
 */
export function FontPicker({ value, onChange, lang = "en", defaultLabel, className = "", compact = false }: {
  value?: string | null;
  onChange: (id: FontPairId | null) => void;
  lang?: string;
  /** Label of the "no pairing" option (e.g. "Template fonts"). */
  defaultLabel: string;
  className?: string;
  compact?: boolean;
}) {
  const ru = lang === "ru";
  const opts: Opt[] = [
    { id: "", label: defaultLabel, display: "inherit", body: "inherit" },
    ...(Object.keys(FONT_PAIRS) as FontPairId[]).map((id) => ({ id, label: fontPairName(id, lang), display: FONT_PAIRS[id].display, body: FONT_PAIRS[id].body })),
  ];
  const cur = isFontPair(value) ? value : "";
  const curIdx = Math.max(0, opts.findIndex((o) => o.id === cur));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(curIdx);
  const [pos, setPos] = useState<{ left: number; top: number; up: boolean } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const typed = useRef({ s: "", t: 0 });

  const place = () => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const h = Math.min(380, window.innerHeight * 0.6);
    const up = r.bottom + h + 8 > window.innerHeight && r.top > h;
    setPos({ left: Math.min(Math.max(8, r.left), window.innerWidth - 288), top: up ? r.top - 6 : r.bottom + 6, up });
  };
  useLayoutEffect(() => { if (open) place(); }, [open]);
  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const close = (e: Event) => { if (!list.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false); };
    const onScroll = (e: Event) => { if (!list.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", onScroll, true);
    return () => { document.removeEventListener("pointerdown", close); window.removeEventListener("resize", place); window.removeEventListener("scroll", onScroll, true); };
  }, [open]);
  useEffect(() => { if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" }); }, [active, open, id]);

  const pick = (i: number) => { setOpen(false); btn.current?.focus(); const o = opts[i]; if (o.id !== cur) onChange(o.id || null); };
  const show = () => { setActive(curIdx); setOpen(true); };
  const onKey = (e: KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, opts.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(opts.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(active); }
    else if (e.key === "Escape" || e.key === "Tab") { if (e.key === "Escape") e.preventDefault(); setOpen(false); btn.current?.focus(); }
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      typed.current = { s: (now - typed.current.t < 700 ? typed.current.s : "") + e.key.toLowerCase(), t: now };
      const i = opts.findIndex((o, k) => k > 0 && o.label.toLowerCase().startsWith(typed.current.s));
      if (i >= 0) setActive(i);
    }
  };
  const sel = opts[curIdx];

  return (
    <>
      <button ref={btn} type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} aria-label={ru ? `Шрифты: ${sel.label}` : `Fonts: ${sel.label}`}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKey}
        className={`flex shrink-0 items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-wine/50 ${className}`}>
        {!compact && <span className="text-[10px] uppercase tracking-[.2em] text-muted">{ru ? "Шрифты" : "Fonts"}</span>}
        <span className="max-w-[11rem] truncate text-[14px] text-ink" style={{ fontFamily: sel.id ? sel.display : undefined }}>{sel.label}</span>
        <span aria-hidden className="text-[10px] text-muted">▾</span>
      </button>
      {open && pos && createPortal(
        <ul ref={list} id={`${id}-list`} role="listbox" tabIndex={-1} aria-label={ru ? "Пары шрифтов" : "Font pairings"} aria-activedescendant={`${id}-${active}`} onKeyDown={onKey}
          className="glass scroll-soft fixed z-[200] max-h-[min(380px,60vh)] w-[280px] overflow-y-auto rounded-2xl bg-white/95 p-1.5 shadow-[0_24px_50px_-20px_rgba(74,20,36,.45)] outline-none"
          style={{ left: pos.left, top: pos.top, transform: pos.up ? "translateY(-100%)" : undefined }}>
          {opts.map((o, i) => (
            <li key={o.id || "default"} id={`${id}-${i}`} role="option" aria-selected={o.id === cur}
              onPointerEnter={() => setActive(i)} onClick={() => pick(i)}
              className={`cursor-pointer rounded-xl px-3 py-2 ${i === active ? "bg-blush/70" : ""} ${o.id === cur ? "ring-1 ring-wine/40" : ""}`}>
              <span className="block truncate text-[19px] leading-tight text-ink" style={{ fontFamily: o.id ? o.display : undefined }}>{o.label}</span>
              <span className="block truncate text-[12px] text-muted" style={{ fontFamily: o.id ? o.body : undefined }}>{o.id ? (ru ? "Анна и Марк · 21 июня" : "Anna & Mark · 21 June") : ru ? "Как задумано в шаблоне" : "As the design intends"}</span>
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </>
  );
}
