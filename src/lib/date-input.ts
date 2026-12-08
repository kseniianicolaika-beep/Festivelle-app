import { isDateKind, type DateKind } from "./date-classify";
import { validDay } from "./ics";

export type DateInput = { title?: string; person?: string | null; kind?: DateKind; date?: string; yearly?: boolean };

/** Validate a manual add / edit body. `full` = every required field must be present (adding). */
export function readDateInput(b: Record<string, unknown>, full: boolean): DateInput | { error: string } {
  const out: DateInput = {};
  if (b.title !== undefined || full) {
    const title = String(b.title ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
    if (!title) return { error: "Give the date a name." };
    out.title = title;
  }
  if (b.person !== undefined) out.person = String(b.person ?? "").replace(/\s+/g, " ").trim().slice(0, 80) || null;
  if (b.kind !== undefined || full) {
    const kind = b.kind ?? "other";
    if (!isDateKind(kind)) return { error: "Unknown kind of date." };
    out.kind = kind;
  }
  if (b.date !== undefined || full) {
    const date = String(b.date ?? "");
    if (!validDay(date)) return { error: "Choose a date." };
    out.date = date;
  }
  if (b.yearly !== undefined) out.yearly = b.yearly === true;
  return out;
}
