"use server";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth/server";
import { emailPrefs, setEmailPrefs } from "@/lib/lifecycle";
import { setMarketing } from "@/lib/consent";

// Marketing emails on/off. Same switch as the one-click unsubscribe link (email_prefs), and every change is logged in
// consents as "marketing" or "marketing_withdrawn" (date, time, terms version).
export async function saveEmailPrefs(form: FormData) {
  const user = await currentUser();
  if (!user?.email) return;
  const on = form.get("reminders") === "on";
  const was = await emailPrefs(user.email);
  if (was.unsubscribed === on) await setMarketing({ email: user.email, on, userId: user.id, source: "studio/settings" });
  await setEmailPrefs(user.email, { anniversary: form.get("anniversary") === "on", coming_up: form.get("coming_up") === "on", coming_up_week: form.get("coming_up_week") === "on" });
  revalidatePath("/studio/settings");
}
