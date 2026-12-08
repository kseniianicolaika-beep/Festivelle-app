# Festivelle — AI-native invitations, websites, videos & greetings

> The name lives in one place: `src/lib/brand.ts`. (Client brief name: FestiVites → now **Festivelle**.)

| | |
|---|---|
| **Live app** | https://hugs.festivelle.love |
| **Marketing site** | https://festivelle.love — repo `Akshay115/web-times` (local folder `Filen/Projects/Festivelle`) |
| **Repository** | https://github.com/Akshay115/Festivelle-app |
| **Hosting** | Vercel project `festivelle/festivelle-app` (client team) auto-deploys from `main` and serves hugs.festivelle.love |
| **Email** | Sequenzy (project “Festivelle”) — auth codes, invitations, reminders, notifications, newsletter list |
| **Backend** | Neon project `raspy-union-09496702`, branch `production` (Postgres, Auth, Object Storage, Realtime, Functions) |
| **AI** | Primary: Experiential Labs GPT-6 Luna (→ DeepSeek V4.1 Flash). Backup: OpenRouter free models, called directly. Then the rule engine |
| **Analytics & CRM** | PostHog (EU cloud) product analytics + HubSpot tracking (portal 247936987), both after cookie consent. Sequenzy holds the main contact list; HubSpot is synced from Sequenzy |
| **Seller** | SENORIA PRIVATE LIMITED (India), CIN U55101GA2026PTC018395 — sole seller worldwide, Russia included (`src/lib/entities.ts`) |
| **Payments** | Razorpay (India INR + international USD) live · NOWPayments (crypto) · a Russian (RUB) method will be added later (YooKassa adapter exists, not configured) |
| **Support** | Heart concierge → WhatsApp +91 72186 78536 |
| **Platform owner** | akshay@lyvena.xyz (permanent admin) |

A conversation-first, romantic platform for ready-made invitation websites, video invitations and digital greetings —
weddings, engagements, anniversaries, birthdays, children's parties, baby showers, bridal showers, rehearsal dinners,
gender reveals, baptisms, corporate parties, conferences, product launches, networking events, holiday parties, dinner
parties, housewarmings, special occasions and greetings. You talk; the design writes itself. **Designing is free**; you pay once only to publish (get your own link) or download.

## The customer journey

1. **Choose** a template on festivelle.love (or at `/studio/new` inside the app — live previews in your own names), or just start talking.
2. **Personalise for free** — by chat (“move the gallery up”, “make it more royal”, “write it in Russian”) or by hand:
   names, texts, photos & gallery, dates, venue, colours/themes, fonts/layouts, motifs, and sections
   (intro, invitation, details, schedule, venue, gallery, RSVP, additional info — add, hide, reorder). Preview on
   desktop and mobile, drafts save automatically. **No public link exists before payment.**
3. **Pay once** (Share → choose a package). The site goes live immediately at **`names.festivelle.com`**
   (Cyrillic names are transliterated: Анна & Марк → `anna-mark`). Upgrades are charged only the difference.
4. **Hosting window:** up to 12 months from activation, but no later than 30 days after the event — whichever comes
   first (both numbers are admin-configurable). Optional one-time extensions (3/6/12 months, or Keepsake forever);
   never auto-renewed. Expired sites show a gentle “this celebration has become a memory” page.
5. **Video invitations & greetings** (`/studio/[id]/video`): three canvas-rendered templates (Whisper, Golden Hour,
   Sealed with Love), 9:16 and 16:9, recorded in the browser (MP4/WebM). Watermarked until purchased.
6. **Digital greetings:** greeting cards with names, photo and message; PNG export is watermarked until purchased.

## Pricing (defaults — every number is editable at `/admin/pricing`)

| Websites | Basic | Premium | Luxury |
|---|---|---|---|
| Weddings & engagements | Essential $19 · ₹999 · 1 490 ₽ | Signature $39 · ₹1 999 · 2 990 ₽ | Heirloom $79 · ₹3 999 · 5 990 ₽ |
| Birthdays, kids, baby & family events, parties, holidays, anniversaries | Simple $7 · ₹399 · 590 ₽ | Signature $15 · ₹799 · 1 190 ₽ | Grand $29 · ₹1 499 · 2 290 ₽ |
| Business events (corporate, conference, launch, networking) | Event $29 · ₹1 999 · 2 490 ₽ | Professional $59 · ₹3 999 · 4 990 ₽ | Enterprise $119 · ₹7 999 · 9 990 ₽ |
| Digital greetings | Card $3 | Keepsake $5 | Luxe $9 |
| Video invitations / greetings | Classic $12 | Cinematic $24 | Heirloom film $39 |

Hosting extensions: 3 mo $9 · 6 mo $15 · 12 mo $25 · Keepsake (forever) $29. AI: 80 free messages/day + 3 free
illustrations, then credit packs (20 credits $5, 60 credits $12). Why not $3/$5/$7: a once-in-a-lifetime, emotional
purchase priced like a template signals “cheap” and leaves no margin after payment fees; the low-ticket occasions keep
an accessible entry point, and regional INR/RUB prices keep it affordable.

## Pricing clarity, conversion & retention (2026-11-26)

The aim is to make it obvious what's free, what you get and when you pay, without pressure: no countdowns or pop-ups.

- **Plain-language packages.** `DEFAULT_PRICING` features in `src/lib/pricing.ts` describe what guests see ("Up to 60
  photos", "Menus, place cards, signs…"). The website mirrors them in EN/RU (`Festivelle/src/lib/site.ts`).
- **Honest links.** Guest links are `hugs.festivelle.love/w/<slug>`. Personal subdomains only work once
  `ROOT_DOMAIN`/`NEXT_PUBLIC_ROOT_DOMAIN` and wildcard DNS exist, which isn't the case in production yet, so no copy
  promises them.
- **Studio hint.** `FreeHint` (studio header, desktop) reads "Free while you design · from ₹999 once, when you share" until
  the celebration has a package.
- **Checkout** (`src/components/Checkout.tsx`) shows "One-time · never renews", a **What's included** list
  (`quote().includes`) and links to Terms and the Cancellation & Refund Policy. If a currency has no payment method
  (roubles until YooKassa or NOWPayments keys exist), it explains that and offers **Pay in USD / INR** buttons, so there's
  no dead end.
- **Suite bundle.** `suite_<premium|luxury>` = website + video invitation of the same tier at `suiteDiscountPct`
  (15%) off (`suitePrice` in `src/lib/pricing-math.ts`, client-safe). It's only for celebrations with no package yet
  and not for greeting cards. The Share panel offers it; fulfilment sets both `tier` and `video_tier`.
- **Friend codes.** Every user gets a personal code (`FRIEND-XXXXXX`, `promos.owner_user_id`) on `/studio/billing`.
  Friends get `referral.percentOff` (10%) off; the sharer earns `referral.credits` (20) AI credits per paid order. Using
  your own code is refused. Promo prices round to whole units.
- **Guest-site credit.** Essential/Simple/Event sites (and previews) show a small "made with ♥ on Festivelle" link to
  festivelle.love (`utm_source=guest_site`). Signature and higher packages are credit-free (also listed as a feature).
  Agency white-label rules are unchanged.
- **Lifecycle emails** (`src/lib/lifecycle.ts`, EN/RU by the celebration's language), run daily by Vercel Cron
  (`vercel.json` → `/api/cron/daily`, 03:30 UTC = 09:00 IST):
  - hosting ends in 14 days (resets after an extension) · a week before the event (replies + checklist) · 1–3 days after
    (thank-you card) · Mondays before the event if new replies came in · wedding anniversary (opt-in only) · unfinished
    unpaid draft after 2 days and after 7 days, then never again.
  - **At most one email per person per day**, the most time-sensitive first. Never sent to the Festivelle team
    (`OWNER_EMAILS`, `ADMIN_EMAILS`, `@festivelle.love`). Each (celebration, kind) is sent once (`email_log`).
  - **One-click unsubscribe** link in every email (`/api/email/unsubscribe`, HMAC-signed with
    `settings.integrations.email_link_secret`, created on first use; `EMAIL_LINK_SECRET` env overrides). Hosts can also
    switch reminders and the anniversary note on/off in **Studio → Settings** (`email_prefs`).
  - **Cron auth.** Only `Authorization: Bearer $CRON_SECRET` is accepted (Vercel Cron sends it automatically).
    `CRON_SECRET` is a *sensitive* env var in the Festivelle Vercel project (set 2026-12-01). Without it the job
    doesn't run at all. See [Security](#security-hardening-2026-12-01).
- **Funnel analytics** (PostHog EU, only after the visitor accepts cookies; never on guest sites): `share_opened`,
  `checkout_opened`, `checkout_started` (provider, currency), `purchase_completed` (on return from payment), plus
  page views. The website sends cookie-free `pricing_group_selected` and `plan_clicked`. Suggested PostHog funnel:
  pricing page → sign-up → `share_opened` → `checkout_opened` → `checkout_started` → `purchase_completed`. There's no
  baseline from before these events existed, so compare week over week from 2026-11-26.

## Security hardening (2026-12-01)

A review of the app and the website turned up no critical issues. Everything below was fixed and deployed:

| Area | What's in place | Where |
| --- | --- | --- |
| Uploads | Raster images only (JPG, PNG, WebP, AVIF, plus HEIC for guest photos). **SVG is refused** because it can carry scripts. The exact byte size is **signed into the upload URL**, so storage rejects any file that isn't the size the API approved (max 15 MB). | `api/assets`, `api/guests/photos`, `lib/storage.ts` |
| Media | `/api/media?raw=1` only streams raster files, sets the content type from the extension and adds `nosniff` plus a sandbox CSP. | `api/media` |
| Guest AI concierge | No longer spends the hosts' purchased credits. Each celebration gets a free allowance of **150 questions a day** (`GUEST_ASKS_PER_DAY`), plus limits per visitor. | `api/guests/ask`, `commerce.ts guestAllowance` |
| Rate limits | Postgres fixed-window limiter (`rate_limits` table, hashed keys, no raw IPs stored; fails open if the DB is down; old windows cleaned by the daily cron). | `lib/ratelimit.ts` |
| Public forms | Honeypot field `hp`, 5 per 10 min and 30 per day per IP, optional Cloudflare Turnstile. CORS allows only festivelle.love, `web-times*.vercel.app` previews and localhost. | `lib/public-api.ts` |
| Invitations by email | 500 addresses per send, 5 sends per celebration per hour, 20 per account per day, 1,500 emails per account per day. | `api/weddings/[id]/send` |
| Other limits | RSVP 15/h per visitor per celebration; guest photos 30/h per visitor and 300/day per celebration; checkout 60 previews and 15 orders per 10 min; team invites 30/h; asset uploads 200/h; domain connects 10/h. | each route |
| Custom domains | A domain already used by another celebration is refused (plus a unique index). Vercel's error text is never shown to users. | `api/weddings/[id]/domain` |
| Promo codes | Limited codes reserve a use **atomically at checkout** (`orders.promo_claimed`). Uses are released if the payment fails, and by the daily cron if the order is never paid (after 1 day). | `api/checkout`, `commerce.ts fulfil` |
| Payments | Razorpay/YooKassa/NOWPayments are re-checked with the provider. NOWPayments now also checks the amount and currency. | `lib/payments.ts` |
| Team | Invites expire after **14 days** and only the invited address can accept. Only the owner can invite, promote, demote or remove admins. | `join/[token]`, `workspaces/[wsId]/members` |
| Neon Auth | The unclaimed `wedding-builder-two.vercel.app` and unused `festivelle-app-git-main-festivelle.vercel.app` were removed from trusted origins. Email/password sign-ups are verified with a 6-digit code: the app shows the code step (`VerifyEmail`) after sign-up and on an unverified sign-in, and invites require `emailVerified`. **Needs** Neon Auth email/password set to `require_email_verification: true`, `email_verification_method: otp`, `send_verification_email_on_sign_up: true`, `auto_sign_in_after_verification: true`. Admin by owner email needs a verified email. | Neon console |
| `/start`, `/save` | Links from festivelle.love (same site) run straight away. From any other site, a signed-in visitor first sees a one-click confirm page that POSTs back (Origin checked). | `lib/cross-site.ts` |
| Cron | Bearer `CRON_SECRET` only, compared in constant time. | `api/cron/daily` |
| Headers | HSTS (includeSubDomains), `X-Frame-Options: SAMEORIGIN`, CSP `frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https:`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP; `X-Powered-By` off. | `next.config.ts` |
| Dependencies | Next 16.4.6 (fixes the 16.4.4 advisory); `npm audit --omit=dev` = 0. | `package.json` |

**Turnstile (optional, both sides at once).** Create a widget in Cloudflare for `festivelle.love` and
`www.festivelle.love`. Put the **secret** in Neon `settings.integrations.turnstile_secret_key` (or the
`TURNSTILE_SECRET_KEY` env var) and the **site key** in the website's `PUBLIC_TURNSTILE_SITE_KEY`, then redeploy
the site. Once the secret exists, every form without a valid token is refused, so never set only one of them.

**Ongoing rules:** never accept SVG/HTML uploads; every new public endpoint gets `allow()`/`screen()`; never
return provider or DB error text to users; run `node --env-file=.env.local scripts/migrate.mjs` before deploying
schema changes.

## Compliance: sellers, location, consent (2026-12-01)

**One seller (since 2026-12-06):** SENORIA PRIVATE LIMITED, India · CIN U55101GA2026PTC018395 · Plot No N-66, PH-IV,
Verna Industrial Estate, Verna, Goa 403722 · kseniia@festivelle.love — for every currency and country, Russia included
(`src/lib/entities.ts`, mirrored in the website's `src/lib/entities.ts`). The previous Russian seller is removed; old
orders may still say `seller = 'ru'`, new ones say `senoria`. The PAN is deliberately not published. Still to fill in:
`SELLER.gstin` and `GRIEVANCE.name` (both repos). Data audit and the proposed Russian architecture: **`docs/compliance-audit.md`**
(awaiting the client's approval — no database or infrastructure changes were made).

- **Location decides the currency, never the language.** `proxy.ts` sets an `fv-country` cookie from Vercel's IP country (on `/`, `/studio/*`, `/start`, `/auth/*`), and `GET /api/geo` returns `{country, region, currency}` for the website. Checkout (`guessCurrency`) opens with the IP country, then the region picked on festivelle.love (`fv-region`), else USD: **India → INR, Russia → RUB, everywhere else → USD**. Visitors can still switch in checkout. (Before 2026-12-06 a saved region or a Russian browser language could open RUB on the English site.)
- **Studio language** follows the festivelle.love page the visitor came from: `?lang=` (forwarded by `proxy.ts` as `x-fv-lang`), then the `fv-lang` cookie the website sets on `.festivelle.love`, then Accept-Language (`src/lib/ui-lang.ts`, client `src/components/UiLang.tsx` → `useUiLang().t(en, ru)`; EN/RU switch in the studio menu). The AI Creator replies and chips come only in that language (`designer.ts`, `ai.ts` system prompt); new celebrations start with guests' language = studio language; another guest language is behind one “Другой язык / Another language” chip. Server error messages, admin-entered names and catalogue names are still English.
- **Templates in the site language:** every template has an English `sample` and a Russian `sampleRu` (`src/lib/catalog-ru.ts`, `sampleFor(t, lang)`); previews render in the studio language, nothing is hidden by language. Review: `/dev/template/<id>?lang=ru`.
- **MAX messenger:** share buttons in the Send panel and guest list (`https://max.ru/:share?text=…` — reported format, not officially documented). Russian order: MAX, Telegram, WhatsApp.
- **Marketing vs service emails:** lifecycle emails that are marketing (draft nudges, thank-you, anniversary) need marketing consent (`mktOk` in `lib/lifecycle.ts`; accounts from before consent logging keep the old opt-out rule). Service emails (expiry, week-before, RSVP digest) go to everyone who hasn't used the unsubscribe link.
- **Checkout** shows how delivery works, the seller for the chosen currency, and an unticked "I accept the offer/terms" box. Pay buttons stay disabled until it's ticked, and the API refuses orders without `accept: true`. Each order stores `seller`, `terms_version` and `terms_accepted_at`.
- **Consent log** (`consents` table, `lib/consent.ts`): sign-up (recorded on the first studio visit; the sign-up form, including Google, requires an unticked consent box), newsletter, contact, partner application, RSVP (required checkbox on guest sites) and checkout. Each record keeps the kind, version (`TERMS_VERSION`), email/user, celebration and time. Guest photo uploads show a notice.
- **Consent & guest privacy (2026-12-06).** Sign-up has three unticked boxes: terms (required), personal-data processing (required) and marketing emails (optional; carried in the `fv-mkt` cookie to the first studio visit, where it is logged as `marketing`; without it the person gets service emails only). The Settings toggle and the unsubscribe link both use `setMarketing()` (`lib/consent.ts`), which flips `email_prefs` and logs `marketing` / `marketing_withdrawn`. The newsletter on festivelle.love has separate data + marketing boxes. Guests' names, emails and phones never reach the public page: `/api/guests/photos` drops uploader names unless the host turns on "show guests' first names" (Guests page → `weddings.profile.privacy.showGuestNames`, then first names only), and personal links no longer carry the guest's email. Hosts delete a guest with all their data (row, RSVPs, RSVP consents) from the Guests page. Anyone can ask to delete/access/correct their data at `/privacy-request` (EN/RU; stored in `inquiries` as `contact` with `payload.topic = 'privacy_request'`; team emailed only when `VERCEL_ENV=production`; listed in Admin → Privacy requests).
- **Data retention.** The daily cron deletes guests' data (guest list, RSVPs, guest photos and their files, RSVP consents) 12 months after a celebration's site expired (`GUEST_DATA_MONTHS`).
- **Admin.** Every admin action that changes money, prices, promos, partners, templates or orders is written to `admin_audit` (`lib/audit.ts`). Neon Auth now signs a user out everywhere when their password is reset.
- **SQL injection (tested 2026-12-01):** all 194 queries are parameterized `sql\`…\`` tagged templates, with no `sql.query`/`unsafe` and no string-built SQL. A payload probe (quotes, OR 1=1, UNION, stacked queries, `pg_sleep` time-based, JSON type confusion) was run against every public endpoint on a schema-only test branch (~1,000 requests). **Result: no SQL injection.** No database error, time delay or changed result came back. The only issue it found, NUL characters (`\u0000`) causing HTTP 500 because Postgres refuses them, is fixed: `stripNul()` in `lib/public-api.ts`, plus a guard in `getWeddingBySlug`.
- **Testing rule:** when running the app locally for tests, blank out every outside service: `SEQUENZY_API_KEY= EXPLABS_API_KEY= OPENROUTER_API_KEY= RAZORPAY_KEY_ID= RAZORPAY_KEY_SECRET= YOOKASSA_SHOP_ID= NOWPAYMENTS_API_KEY=`, and point `DATABASE_URL` at a schema-only branch (whose `settings` table is empty). On 2026-12-01 a probe run without this sent ~300 real notification emails to the owner inbox.

## Payments (RUB method to be added later)

Stripe and PayPal don't serve Russian cards, so checkout offers the right acquirer per currency
(`src/lib/payments.ts`). Every payment is re-verified **server-to-server** before anything unlocks
(`/api/payments/return`, plus webhooks), and fulfilment is idempotent (`src/lib/commerce.ts`).

| Provider | Currency | Who it's for | Env vars | Webhook URL |
|---|---|---|---|---|
| **YooKassa** | RUB | Russian cards, МИР, СБП, SberPay, YooMoney. Requires a Russian ИП/ООО or самозанятый. | `YOOKASSA_SHOP_ID`, `YOOKASSA_SECRET_KEY` (opt. `YOOKASSA_RECEIPTS=1`, `YOOKASSA_VAT_CODE` for 54-ФЗ receipts) | `/api/payments/yookassa` (event `payment.succeeded`) |
| **Razorpay** ✅ live | INR, USD | UPI, Indian cards, netbanking, international cards | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (or Neon `settings.integrations`, see below) | `https://hugs.festivelle.love/api/payments/razorpay` (event `payment_link.paid`) |
| **NOWPayments** | USD (paid in crypto) | Anyone, incl. Russians abroad | `NOWPAYMENTS_API_KEY`, `NOWPAYMENTS_IPN_SECRET` | `/api/payments/nowpayments` |
| Test | any | Local development only (`PAYMENTS_TEST_MODE=1`, or admins in dev) | — | — |

Until a provider's keys are set, checkout says payments in that currency open soon. Admins can **comp** a package
from `/admin`. Alternatives if YooKassa isn't possible: Robokassa or CloudPayments (same adapter shape).

### Razorpay (live since 2026-11-26)

- **Keys.** Env vars win; otherwise `loadPaymentKeys()` in `src/lib/payments.ts` reads them from the Neon row
  `settings.key = 'integrations'` (`value.razorpay_key_id`, `value.razorpay_key_secret`,
  `value.razorpay_webhook_secret`), cached 5 minutes. That's how the client's Vercel project gets them. Live keys are
  stored there now. To rotate, generate a new key pair in the Razorpay dashboard (Account & Settings → API Keys),
  then merge the new values into that row (`UPDATE settings SET value = value || '{"razorpay_key_id":"…",…}'::jsonb
  WHERE key = 'integrations'`). Never commit keys. Locally they sit in the git-ignored `.razorpay.local`.
- **Webhook.** In the Razorpay dashboard: Account & Settings → Webhooks →
  `https://hugs.festivelle.love/api/payments/razorpay`, active event `payment_link.paid`, secret =
  `razorpay_webhook_secret`. The route checks the `x-razorpay-signature` HMAC, then re-fetches the link from Razorpay
  before fulfilling. The return redirect (`/api/payments/return`) verifies the same way, so payment still unlocks if a
  webhook is late.
- **How a payment works.** Checkout creates a Razorpay **Payment Link** (`reference_id` = our order id) and sends the
  customer to its `short_url`. Paid = link status `paid`, same `reference_id`, `amount_paid` ≥ order amount.
- **USD needs a phone number.** Razorpay refuses international (USD) links without the customer's name, email and
  phone, so checkout shows a "Mobile number" field when USD + Razorpay is offered (`needsPhone`, `cleanPhone`). INR
  doesn't need it.
- **Refunds.** `/admin/orders` has a **Refund** button on paid Razorpay orders: it refunds the captured payment in
  full through the Razorpay API (`refundRazorpay` in `src/lib/payments.ts`), marks the order `refunded` and shows the
  Razorpay refund id (`orders.refund_ref`). The package itself stays active; switch it off by hand if needed. Other
  providers still show "mark refunded" (refund in their dashboard first). Policy wording lives on the website at
  festivelle.love/refunds; checkout links to it and to the Terms. Never promise a refund.
- **₹1 payment check.** `/admin/orders` → **Run ₹1 payment check** makes a real ₹1 Razorpay payment link (order product
  `check_inr`, unlocks nothing). Pay it, come back, and the order should read `paid`; then press **Refund**. Use it after
  rotating keys or changing the webhook. The webhook logs `razorpay webhook <event> order=<id> fulfilled=<bool>` in the
  Vercel runtime logs.
- **Deploys.** Pushes to `main` deploy `festivelle/festivelle-app` automatically. A Vercel token for the Festivelle
  team (both projects) is kept outside the repo; never commit it.
- **CLI.** The Razorpay CLI (`razorpay`, installed in `~/.local/bin`, configured with `razorpay configure`) is handy for
  checks: `razorpay payment-links list`, `razorpay payments list`, `razorpay payment-links fetch <plink_id>`,
  `razorpay refunds …`. It can't manage webhooks or account settings; use the dashboard for those.

## Festivelle for Slack (business workspaces)

Companies connect Slack from **Studio → Workspace → Festivelle for Slack** (`/studio/settings/slack`). Only workspaces of
type *Agency / business* (`workspaces.kind = 'agency'`) can connect; everyone else sees an upgrade prompt, and only
owners/admins can install or disconnect. Without the four Slack secrets the page explains the feature and says
"Coming soon" instead of showing **Add to Slack**.

| What | How |
|---|---|
| Install | `GET /api/slack/oauth?workspace=<id>` → Slack OAuth v2 with a signed, 10-minute `state` bound to the Festivelle user + workspace → `oauth.v2.access`. One Slack team ↔ one workspace. The bot token is stored **encrypted (AES-256-GCM, key = SHA-256 of `slack_token_key`)** in `slack_installs`. `app_uninstalled` / `tokens_revoked` delete the row; **Disconnect** also calls `auth.revoke`. |
| Requests | `/api/slack/commands`, `/api/slack/interactions`, `/api/slack/events` verify Slack's v0 HMAC signature on the raw body with a 5-minute window (`lib/slack/util.ts`). Each answers within 3 s; slow work (creating celebrations, user lookups, posting) runs in `after()` and answers via `response_url` / `chat.postMessage`. |
| `/festivelle card @person [occasion]` | Creates a greeting-card celebration in the linked workspace (template picked from the occasion; owner = the installer) and posts it with **Sign the card** + **Open in Festivelle**. "Sign the card" opens a modal → `card_signatures` (one per Slack user, editable). Signatures show as a "Signed by N" wall under the greeting's page (`/w/<slug>`, `SignatureWall.tsx`) — names and messages only. The page itself is public only once the card is published (paid), like every celebration. |
| `/festivelle invite` | Modal (event name, date, venue) → a corporate-party celebration (template Onyx Gala) → posted with **Going / Not going**. Each click replaces that Slack user's RSVP (`rsvps.slack_user_id`, name + email from `users.info`). |
| `/festivelle upcoming` · `help` | Birthdays, work anniversaries and events in the next 30 days (ephemeral) · the command list. |
| People & dates | Upload a CSV (`name, email, slack_id, birthday, start_date`; birthday `DD/MM` — a year, if present, is dropped and never stored) or **Match by Slack email** (`users.lookupByEmail`). Birthdays can be switched off per person. Table `team_people`. |
| Daily posts | `/api/cron/daily` → `runSlackDaily()`: on the day and **3 days before**, a message with **Make a card** in the chosen channel (picked on the settings page; defaults to the first channel `/festivelle` is used in). `slack_posts` makes each post happen once. 29 Feb birthdays are celebrated on 28 Feb in other years. Invite **@Festivelle** to that channel. |

**Setup.** Create the app from `docs/slack-app-manifest.yml` (api.slack.com/apps → From an app manifest), then put
`slack_client_id`, `slack_client_secret`, `slack_signing_secret` and a random `slack_token_key` (e.g.
`openssl rand -base64 32`; changing it later makes stored tokens unreadable, so teams would need to reconnect) into Neon
`settings.integrations` or env (`SLACK_CLIENT_ID`, …). Scopes: `commands, chat:write, users:read, users:read.email,
channels:read`. Check: `node scripts/check-slack-print.mjs` (signatures incl. Slack's documented example, encryption,
state, parsing, date logic). **Not yet tested against a real Slack workspace.**

## Printed cards (Gelato / Prodigi)

Every non-website piece has **Order prints** in the studio toolbar → `/studio/[id]/print-order/[docId]`: folded or flat,
A5 or 5×7 in, silk or premium paper, envelopes, then **ship to me** (quantity + address) or **mail each guest** (one card
to each guest with a postal address; addresses are added right there and stored in the optional `guests.address`).

- **Quote.** `POST /api/print/quote` asks the provider for every shipment and shows printing + shipping + the Festivelle
  margin (`print_markup_percent`, default 30%, total rounded up to a whole unit) in USD or INR (roubles: USD).
  Routing (`lib/print/core.ts`): **India → Gelato; UK/EU/US/CA/AU → Prodigi; everywhere else → Gelato**, and the other
  provider if the first can't make or quote the product.
- **Pay.** The browser renders the piece at **300 dpi with 3 mm bleed** (A5 = 1819 × 2551 px) to JPEG, uploads it to the
  workspace library, then `POST /api/print/orders` **re-quotes on the server** and creates a `print_orders` row
  (`quoted`). Payment uses the normal checkout with product `print_<id>` (no promo codes; quote valid 24 h; the delivery
  text says it's shipped). **Nothing is ever charged without a provider quote.**
- **Fulfil.** When the order is paid, `fulfil()` marks the print order `paid` and submits one provider order per
  shipment (reference `<print id>-<n>`) with a 7-day signed link to the file. Failures → `failed` + an email to the team;
  **Admin → Print & Slack** (`/admin/print`) can retry or refresh status.
- **Status.** `/api/print/webhook/gelato` and `/api/print/webhook/prodigi` (`?token=<print_webhook_secret>` — neither
  provider signs webhooks) re-read the order from the provider and update `submitted → in_production → shipped →
  delivered`. The customer gets one email with tracking when it ships. Gelato: add the URL in the Gelato dashboard
  (event `order_status_updated`); Prodigi: sent as `callbackUrl` on each order.
- **No provider keys:** the page shows **Request printed cards** (product, quantity, address, notes) → `print_orders`
  status `requested` + an email to `OWNER_INBOX`. Reply with a price by email; nothing is charged.

**API details.** Confirmed from public docs: Gelato `POST /v4/orders`, `POST /v4/orders:quote`, `GET /v4/orders/{id}`,
header `X-API-KEY`, order/quote field names, fulfilment statuses and webhook fields; Prodigi v4.0 base URLs (live +
sandbox), header `X-API-Key`, Orders/Quotes shapes, CloudEvents callbacks, greeting/postcard SKUs. **Assumed (check
before going live):** Gelato premium-paper and folded product UIDs, Gelato file `type: "default"`, Gelato quote nesting;
Prodigi `printArea: "default"` for these SKUs; 3 mm bleed; Gelato envelopes (none unless `print_sku_overrides` has
`gelato:envelope:<size>`). Override any product code with `print_sku_overrides` JSON, keys
`<provider>:<flat|folded>:<a5|5x7>:<standard|premium>:<portrait|landscape>`. Try Prodigi first with
`prodigi_sandbox = "1"`. Folded cards send the front design only (inside left blank).

## Integration settings (Slack + print)

All read by `src/lib/integrations.ts`: env var (upper case) first, else Neon `settings.integrations.<name>`, cached 5 min.

| Key | Used for |
|---|---|
| `slack_client_id`, `slack_client_secret`, `slack_signing_secret` | Slack app (Basic Information) |
| `slack_token_key` | Encrypts bot tokens at rest (any long random string; keep it stable) |
| `gelato_api_key` · `prodigi_api_key` · `prodigi_sandbox` | Print providers (`"1"` = Prodigi sandbox) |
| `print_markup_percent` | Margin on printer cost + shipping (default 30) |
| `print_webhook_secret` | Token in the print webhook URLs (required for status webhooks) |
| `print_sku_overrides` | JSON map of product codes (see above) |

Migration (`scripts/migrate.mjs`): `slack_installs`, `team_people`, `slack_posts`, `card_signatures`, `print_orders`,
`rsvps.slack_user_id`, `guests.address`.

## Website ↔ app contract (festivelle.love → hugs.festivelle.love)

The public site owns browsing (categories, templates, pricing, AI Creator, partners); the app owns accounts, editing,
payment and publishing. Shared data lives in **`src/lib/taxonomy.json`** (6 categories → subcategories → app occasions
+ tags, 24 holidays with dates per region, 3 products). The site copies it and the catalog with
`node scripts/sync-catalog.mjs ../Festivelle-app` (run from the website folder).

| Link / endpoint | What it does |
|---|---|
| `/start?template=<id>&product=invite\|website\|video&tier=basic\|premium\|luxury&lang=ru` | Signs up/in if needed (keeps the destination), creates the celebration with that template, opens the right editor (`?piece=` or `/video`); the chosen package is highlighted when publishing |
| `/start?idea=<text>&o=<occasion>&product=…` | AI Creator: creates the celebration (occasion guessed from the idea when missing) and sends the idea as the first chat message |
| `/start?o=<occasion>&tag=<tag>&product=…` · `/start?product=…` | In-app template picker, filtered (tag-matched templates first) |
| `/save?template=<id>` | Adds to **My saved templates** (`/studio/saved`) |
| `/auth/sign-in` · `/auth/sign-up` · `/auth/forgot-password` | Auth; password recovery by 6-digit email code |
| `POST /api/subscribe` · `/api/partners/apply` · `/api/contact` | JSON, CORS for festivelle.love. Newsletter → Sequenzy subscriber (tags `newsletter`, `lang-*`, `region-*`); partner application → inactive row in `partners` (approve in `/admin/partners`) + emails; contact → owner email. All are also kept in `inquiries`. |

**The app has no landing page or public marketing pages.** festivelle.love is the only public front door.
`/` sends signed-in people to `/studio` and everyone else to `/auth/sign-in` (which links back to the website). The
app's old public URLs forward to the website in `next.config.ts` (`/templates`, `/templates/<id>` → `/template/<id>`,
`/pricing`, the 11 `/invitations/<slug>` pages → matching `/celebrate/…`), so old links and indexed pages still land
somewhere useful. `robots.txt` disallows everything; there is no sitemap. The vendor directory is a signed-in studio
page, `/studio/vendors` (old `/partners` redirects there); partner *applications* come from festivelle.love/partners.
Dashboard views: `/studio?view=invitations|websites|videos`, `/studio/saved`. The 404 page and expired-celebration
page link back to festivelle.love. Template preview components used by the studio live in `src/components/templates/`.

## Email (Sequenzy)

All mail goes through Sequenzy (`src/lib/sequenzy.ts`); Resend is only an optional fallback. The key is read from
`SEQUENZY_API_KEY`, or — for the Festivelle team's Vercel project, whose env we can't edit — from the Neon row
`settings.key = 'integrations'` (`value.sequenzy_api_key`). Sender: `EMAIL_FROM` (default
`Festivelle <hello@festivelle.sequenzymail.com>`); owner notifications go to `OWNER_EMAIL` (default kseniia@festivelle.love).
Neon Auth sends verification and password-reset codes through the webhook `POST /api/email/auth-webhook`
(Ed25519-verified; configure with `neon neon-auth config webhook update`). Check sends with
`sequenzy email-sends list`.

## Admin dashboard (`/admin`)

- **Celebrations** — every site, owner, occasion, package, expiry, RSVPs; comp a package.
- **Orders & revenue** — per-currency revenue, product mix, partner commission owed, refunds.
- **Pricing & packages** — every price (USD/INR/RUB), package features & limits, hosting rules and extensions, video
  tiers, AI allowances/credit costs, partner listing fees. Saved to `settings.pricing`; no deploys needed.
- **Promo codes** — % off, max uses, expiry, optionally tied to a partner.
- **Partners** — salons, planners, photographers, videographers, florists, bakeries, shops, online stores: free /
  featured / sponsored listings (shown at `/partners`), offers, referral link `/r/<code>` (60-day cookie), commission %,
  agreement notes, clicks and attributed orders.

## Subdomains & SSL

Set `ROOT_DOMAIN=festivelle.com` and `NEXT_PUBLIC_ROOT_DOMAIN=festivelle.com` in Vercel, add the apex and the
wildcard `*.festivelle.com` to the Vercel project (wildcards need the domain's nameservers on Vercel — Vercel then
issues SSL for every subdomain automatically). `src/proxy.ts` sends `<sub>.festivelle.com` to the site; Luxury
customers can also connect their own domain (Vercel Domains API).

## AI (free models)

Every AI call (designer chat, `/api/ai/write`, the guest concierge) goes through one chain in `src/lib/ai.ts`
(`completeText`). Each provider is called **directly**:

1. **Experiential Labs** (primary) — `gpt-6-luna`, then `deepseek-v4.1-flash`, OpenAI-compatible at
   `https://api.experientiallabs.ai/v1`. $0 within the Free plan's shared pool (10 req/min, 250K tokens/min, 1M
   tokens/day, resets 00:00 UTC). The account must be verified with a card first (a $1 hold, released, not
   charged) — until then it answers 402 and the chain moves on.
2. **OpenRouter** (backup, direct — never routed through Experiential Labs) — free models only:
   `nvidia/nemotron-3-ultra-550b-a55b:free` → `nvidia/nemotron-3.5-super-vl:free` (reads images too) →
   `openrouter/free`. `OPENROUTER_MODEL` may override the first choice, but only with a `:free` model.
3. The rule-based designer, so the chat never breaks.

**Keys** (`src/lib/ai-keys.ts`): `EXPLABS_API_KEY` / `OPENROUTER_API_KEY` env vars win; otherwise they're read
from the Neon row `settings.key = 'integrations'` (`value.explabs_api_key`, `value.openrouter_api_key`), cached 5
minutes. That's how the client team's Vercel project gets them — its env can't be edited from our account. To rotate
a key, update that JSON value (and `.env.local` locally). `/admin` shows which providers are configured.

Per-user metering (`ai_usage`, `credits`) keeps one user from draining the shared pool. `/api/ai/visual` generates
illustrations when `IMAGE_MODEL` is set (image models are not in the free plan). Upgrade to Experiential Labs Pro
($20/mo, 10×) when traffic grows.

## Analytics, HubSpot & contacts

`src/components/Analytics.tsx` (mounted in the root layout) shows a small EN/RU cookie banner on app pages. Only
after **Accept** does it load PostHog (`https://eu.i.posthog.com`, pageviews on route changes, person profiles only
for identified users) and the HubSpot tracking script (`js-na2.hs-scripts.com/247936987.js`). Hosts' published
celebration sites (`/w/*`, `/d/*`, subdomains and custom domains) are never tracked. The PostHog project token and
HubSpot portal ID are public values, so they default in code; `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`,
`NEXT_PUBLIC_HUBSPOT_PORTAL_ID` and `NEXT_PUBLIC_APP_HOSTS` (extra app hostnames) override them.

**Contacts:** Sequenzy is the main contact list (newsletter, sign-ups). HubSpot gets the same contacts through the
Sequenzy ↔ HubSpot connection, set up by hand in Sequenzy — the app doesn't write to HubSpot directly.

Composio and Monid are deliberately **not** used here: email, payments, analytics and CRM are already covered by
direct integrations, and Monid's pay-per-call data APIs have no feature in this product to serve.

## Templates (90 bespoke, hand-composed suites)

Every catalog template (`src/lib/catalog.ts`) is now its **own module** in `src/templates/<group>/<id>/` with a
bespoke `Site.tsx` (the published website) and `Card.tsx` (all 12 paper/social kinds), hand-built SVG artwork, its own
type system and a signature opening. `src/templates/types.ts` is the contract; `src/templates/registry.ts` maps
catalog ids → modules; `Paper.tsx` / `WeddingSite.tsx` dispatch to them when `design.template` is set (older pieces
fall back to the generic layouts).

New-occasion suites live in their own catalog files and template groups: `catalog-events.ts` → `src/templates/events`
(bridal shower, rehearsal dinner, gender reveal, baptism), `catalog-business.ts` → `src/templates/business`
(corporate party, conference, product launch, networking — price group `business`), `catalog-social.ts` →
`src/templates/social` (dinner party, housewarming, special occasion), `catalog-holidays.ts` → `src/templates/holidays`
(Diwali, Christmas, New Year, Easter, Holi, Eid parties), `catalog-world.ts` → `src/templates/world` (international
birthdays and children's parties; its business and social suites are listed in `catalog-business.ts` / `catalog-social.ts`)
and `catalog-destinations.ts` → `src/templates/destinations` (India destination weddings). Both groups share
`src/templates/world/_shared` (`wVars`, `CardShell`/`CardCopy`, `Chapters` with a per-template skin, CSS-first openings
that show the final frame under `.w-still` / reduced motion). `tags` place templates under subcategories and holidays
(e.g. `milestone`, `first-birthday`, `diwali`); the `TAGS` map in `catalog.ts` tags the original suites. Keep CSS class
names prefixed per group, and round trig-computed SVG coordinates (server/client float digits differ).

| Group | Templates |
|---|---|
| Weddings (16) | Ashwem Dusk (Goa sunset → night), Lisbon Letter (azulejo, wax seal), Maharani (palace curtain, WebGL gold dust), Neva Monogram (White Nights), Mogra Bloom, Haldi Sun, Noor Nikah (lantern jaali doors), Starlit Sangeet (constellation names), Gatsby Vows (gilded gates), Vologda Lace (lifted lace veil), Gzhel Garden (painted plate), Mehendi Ambi (henna cone), Sage Linen, Terracotta Table, Lotus Vows (Russian–Indian fusion), Our Polaroids |
| Engagements (8) | Solitaire, Champagne Toast, Roka Marigold, Moscow Evening, Ring Ceremony, She Said Yes, Wisteria Promise, Snapshots of Us |
| Anniversaries (6) | Pearl Years, Ruby Devotion, Golden Jubilee, Then & Now (drag comparison), Silver Birch (Серебряная свадьба), Champagne Decade |
| Birthdays (8) | Champagne Noir (pop the cork), Dirty Thirty (disco), Forty Fabulous (deco), Fifty Garden, Sixty Blessings (light the lamps), Sundowner, День рождения (Gzhel), Velvet Cake (blow out the candles) |
| Children's parties (8) | Balloon Parade (pop to reveal), Under the Sea, Starship (3-2-1 launch), Sleepy Moon, Sunshine Picnic, Little Artist (paint splashes), Princess Castle (doors open), Jungle Safari |
| Baby showers (6) | Cloud Nine, Godh Bharai, Little Star, Blush Bundle (untie the ribbon), Bump Portrait, Sage Lullaby |
| Greetings (10) | Love Letter, Many Happy Returns, Festival of Lights (light the diyas), Eid Mubarak, Merry Christmas (frosted window), С Новым годом (midnight chimes), Maslenitsa (flip the blin), With Gratitude, Welcome Little One, Memory Portrait |
| World (11) | Milestone Soirée (foil number, clinking coupes), Pressed Bloom, Little Explorers (compass + route), Fairy Garden (toadstools, fireflies), Carousel, Jazz Supper Club, Gallery Opening (white cube), Boardroom Summit, Annual Awards (spotlights + trophy), Launch Lab (gradient mesh, T-minus), Rooftop Mixer |
| India destinations (7) | Goa Sunset Vows, Udaipur Lakeside, Jaipur Pink City, Kerala Backwaters, Marine Drive (engagement), Delhi Haveli, Rishikesh Ganga — tagged `destination` + place for SEO pages |
| European (13) | Parisian Salon (wax seal, salon doors part), Tuscan Villa, Aegean Blue, Riviera Lake, Provence Lavender, English Garden, Nordic Minimal, Vienna Ball, Castle Highlands, Barcelona Modern, Mono Line, Crystal Anniversary, Bridal Brunch |

**European collection** (`catalog-europe.ts` → `src/templates/europe`, tag `european` + place names): elegant European
weddings, modern minimalist, classic luxury and garden suites for international couples (weddings, engagements,
anniversaries, a bridal shower). They share `europe/_shared/kit.tsx` — `EuSite` (hero + CSS-first `opening` overlay +
ordered sections + RSVP slot) and `EuCard` (modes `stack` / `crest` / `left`) — with occasion-aware words in
`_shared/words.ts` and extra faces in `_shared/fonts.ts`; every stack starts with `var(--f-display|--f-script|--f-body, …)`
so a chosen font pairing wins. Openings play without JS, never block clicks, and are hidden under reduced motion.

**Motion:** GSAP (ScrollTrigger, SplitText, DrawSVG), Lenis smooth scroll and light OGL/WebGL layers (gold dust,
starfields, bubbles, embers, snow). Openings are CSS-first (no flash, work without JS); everything honours
`prefers-reduced-motion`; `compact` previews skip scroll-jacking, WebGL and audio; `animate=false` cards are static
for PNG/print. All text is editable (`<E>`), photo slots and sections are editor-aware, palettes/fonts honoured.
EN/RU/HI with Cyrillic and Devanagari fonts per template.

**Music:** each template declares a score; `src/templates/_kit/Music.tsx` synthesises it live in WebAudio (piano
romance, strings waltz, sitar dawn, music box, lo-fi glow, folk balalaika, ambient sea, celebration swing) — no audio
files, no licensing. Off by default; guests tap “♪ Play our song”.

**Review:** `/dev/template/<id>?kind=website|invite|save|story|thankyou|greeting&lang=en|ru` (dev only) renders any
template with sample data in either language; `/dev/music`, `/dev/studio` likewise.

**Languages:** every design is offered in English and Russian, whatever its culture. `sample` (catalog files) is the
English sample celebration; `src/lib/catalog-ru.ts` holds the Russian one (`t.sampleRu`, `sampleFor(t, lang)`).
Previews (`LiveTemplate`, `PosterWall`, `/studio/new`) render in the studio language (`useUiLang()`), and a celebration
created from a template (`/start?lang=`, `/studio/new`) starts with guest language = studio language. Templates read
`profile.language` for every guest-facing word; keep new strings bilingual.

## Logo & favicon

The logo is the one in the client's site template and is identical to festivelle.love's (web-times
`src/components/Brand.astro`): “Festivelle” in **Parisienne** (`--font-parisienne`, loaded in `src/app/layout.tsx`;
letter-spacing −0.02em + a 0.012em stroke), wine ink `#7a1c33`, followed by the template's **calligraphic brush heart**
(a filled SVG path traced from the template — same path on both sites). `<Wordmark />` in
`src/components/brand/Wordmark.tsx` renders it (default 2.05rem, like the site header; `tone` recolours it on dark
panels); the proportions live in `.brand-word` / `.brand-heart` in `src/app/globals.css` (heart ~0.94em tall, 0.23em
after the “e”). `<Seal />` / `<Heart />` are the heart alone, for tight spots (studio toolbar on phones). Change both
repos together.

Favicon = the calligraphic heart from the client's round logo, transparent: `src/app/favicon.ico` (16/32/48),
`src/app/icon.png` (512) and `src/app/apple-icon.png` (heart on cream) — Next.js emits the `<link>` tags.

## Social links

Festivelle's profiles live in `SOCIAL` in `src/lib/brand.ts`: Instagram `festivelle_lover`, Facebook page
“Festivelle Love”, Pinterest `kseniia0274`, LinkedIn (Kseniia Kalendarova), YouTube
`@festivelle` and X `festivelle_love` — the resolved
profile URLs of the client's share links, without tracking parameters. `<SocialLinks />`
(`src/components/brand/SocialLinks.tsx`, same line icons as the site footer) shows them on the sign-in / sign-up page
(romance panel on desktop, under the card on phones) and in the concierge heart panel (“Follow us”, so on every
studio page); `brandedEmail()` in `src/lib/sequenzy.ts` lists them in every email footer. The marketing site keeps
the same list in its `src/lib/site.ts` (`SOCIAL`) — change both repos together.

## Product design

Brand system (the festivelle.love logo, fluid type scale, motion tokens in `src/templates/_kit/motion.ts`), an
Awwwards-style landing page (live bespoke templates in the hero, scroll story, poster wall, occasion index),
`/templates` poster wall where each card plays its opening in view, and a calmer studio: floating chat, desktop/phone
device frames for websites, a “bloom” onboarding as the first names arrive.
## Visual editor (in sync with the conversation)

Conversation stays first, but the preview is directly editable (“✎ Edit on preview”):
click any text to edit inline, click a photo to swap it, select a section to move/hide it; a floating toolbar sets
font pairing, size, alignment and a curated accent palette (free colour picker on Luxury). Undo/redo (⌘Z) and version
history (`doc_versions`). Chat and editor write the same design — one source of truth — and each visual edit is logged
as a quiet chat line (`messages.kind = 'edit'`) so the AI knows the context. **Point and ask:** select an element and
say “make this warmer” or “translate this to Russian”; the AI receives the selected element.

- **Live collaboration** — couples, family and planners edit together in real time. Any change (chat turn, visual
  edit, theme, publish) bumps a per-celebration signal via Postgres triggers (`collab_signal`), streamed with Neon
  Realtime; other open studios refresh instantly (never mid-typing). Presence (`collab_presence`, 15 s heartbeat) shows
  who's here as avatars, and what each person has selected glows on the preview in their colour.
- **Drag-to-reorder sections** — drag sections directly on the website preview (desktop), or use the touch-friendly
  drag list under “Sections” (works on phones). Each move is logged to the chat and undoable.
- **Photo cropping** — ✂ on any photo (or “Crop current”) opens a cropper: drag to position, pinch/scroll/slide to zoom,
  aspect presets (this piece, original, 1:1, 4:5, 3:2, 16:9). Saves a new high-quality JPEG (≤2400 px) to the library
  and applies it; the original is kept.

## Guests

- Guest list `/studio/[id]/guests`: households, per-event invitations, plus-ones, meal & dietary answers, CSV
  import/export, reminders to non-responders, per-guest WhatsApp/Telegram/email links.
- Personal links `?g=<token>` greet each guest by name, show only their events and pre-fill the RSVP.
- Guest photo uploads (Premium+) into a host-moderated gallery; a guest Q&A assistant on the live site answers only
  from the hosts' details (free models, metered on the host's allowance).

## Connections (Composio)

`/studio/settings/connections` (linked from Workspace settings) lets each **user** connect their own **Gmail**,
**Outlook** (mail + calendar share one Microsoft connection), **Google Calendar** and **Google Contacts** through
Composio-managed OAuth (`src/lib/composio.ts`). Routes: `GET/POST/DELETE /api/integrations` (status, start OAuth →
`{ url }`, disconnect; signed-in + rate-limited) and `GET /api/integrations/callback?toolkit=…` (Composio returns
here, then the page shows a success/failed notice). Privacy promise on the page: we only send what the user asks,
never read the inbox, import contacts only on request.

- **Key:** `COMPOSIO_API_KEY` env, else Neon `settings.integrations.composio_api_key`. Without it the page says
  "not available yet", sending falls back to Festivelle's own sender, contacts come from CSV/vCard only.
- **Tools used:** `GMAIL_SEND_EMAIL` (`recipient_email`, `subject`, `body`, `is_html`), `OUTLOOK_SEND_EMAIL`
  (`to`, `to_name`, `subject`, `body`, `is_html`, `save_to_sent_items`), `GOOGLECONTACTS_LIST_CONNECTIONS`
  (`person_fields=names,emailAddresses,phoneNumbers,birthdays,events`, paged), `OUTLOOK_LIST_USER_CONTACTS`
  (`user_id=me`, `select`, paged). Toolkit slugs: `gmail`, `outlook`, `googlecalendar`, `googlecontacts`.

## Contacts

`/studio/contacts` (studio tab) — one address book per **workspace** (table `contacts`, unique per
`lower(email)`). Search, filter by group, add / edit / delete, bulk delete, bulk add/remove group, export CSV,
"Add to guest list" (creates guest rows with personal tokens) and "Invite by e-mail" (opens the mass-invitation
composer with the selection).

- **Import:** CSV (UTF-8 with or without BOM, `,` `;` or tab, quoted fields, column-mapping preview, Excel /
  Google / Outlook / Russian headers recognised) and vCard 2.1/3.0/4.0 (`BDAY`, `ANNIVERSARY`, `CATEGORIES`,
  quoted-printable, folded lines), up to **5,000** rows. Parsed in the browser (`src/lib/contacts-parse.ts`) and
  re-validated by `POST /api/contacts`. Google Contacts / Outlook import via `POST /api/contacts/import`.
- **Dedupe:** by e-mail; an existing contact keeps its name and gains missing phone/dates/notes and new groups.
- **Dates:** a birthday without a year is stored as year **1904** (shown without a year).
- After an RSVP, the guest list has **"Save to contacts"** per guest who replied (`POST /api/contacts` with
  `fromWedding` + `guestIds`, source `rsvp`).
- Check the parsers: `node scripts/check-contacts-parse.mjs`.

## Mass invitations

`/studio/[id]/invitations` (button "Invite by e-mail" on the guest list). Pick guests (or *everyone with an
e-mail* / *not invited yet* / *haven't replied*), contacts and contact groups; "Write it for me" (AI: tone
elegant/warm/fun/formal, 12 languages, length; uses names, date, venue, events and story; metered like all AI
text, ready-made draft when AI is off); editable subject, body (`{first_name}` merge field) and button label;
live preview; test-send to yourself; send **From my Gmail / From my Outlook / From Festivelle**.

- Every e-mail: the **invitation card image** (`GET /api/invite-card/[slug]`, PNG via `next/og`, public only for
  published, online celebrations), the message, a big button to the event website with the guest's **personal
  RSVP link** (`?g=token`), and an **unsubscribe link** (`/api/email/invite-unsubscribe`, HMAC with the same
  secret as lifecycle links; GET confirms, POST records → `mail_unsubscribes` + `contacts.unsubscribed_at`;
  unsubscribed people are excluded from every later send of that workspace).
- **Queue:** `mail_jobs` + `mail_job_items` (`queued/sending/sent/failed/skipped`, attempts, error). The first
  batch goes in the request, more each time the host's open page polls (`GET …/invitations?tick=1`), the rest in
  the daily cron (`/api/cron/daily`, after lifecycle e-mails). Items are claimed atomically; up to 3 attempts;
  "Retry failed", "Resume" and "Cancel the rest" on the page.
- **Caps (per sending user, rolling 24 h):** Gmail **400**, Outlook **250**, Festivelle **1,500** (shared with the
  single-send route). Over the cap, the job waits and continues the next day. Per send: Festivelle 500
  recipients, Gmail/Outlook 2,000. Sends: 5 per celebration per hour, 20 per account per day; tests 10/hour.
- Only for **published, non-expired** celebrations (the publishing paywall). Contacts who aren't guests yet join
  the guest list; guests are marked invited (`status='sent'`, `sent_at`) like the existing invite route.
- Deleting a guest also deletes their queue items; the 12-month guest-data purge deletes the celebration's jobs.

**Settings keys:** `COMPOSIO_API_KEY` / `settings.integrations.composio_api_key`; existing
`settings.integrations.email_link_secret` (or `EMAIL_LINK_SECRET`) signs unsubscribe links; `APP_URL` is used for
links when set. Migration: run `scripts/migrate.mjs` (adds `contacts`, `mail_unsubscribes`, `mail_jobs`,
`mail_job_items`).

## Marketing & SEO

All marketing, SEO pages and the sitemap live on **festivelle.love** (repo `Akshay115/web-times`). The app is
deliberately not indexed (see the contract above). Change the public URL with `SITE_URL` (default
`https://festivelle.love`, read in `src/lib/brand.ts` and `next.config.ts`).

## Workspaces & agencies (earlier pieces)

- **12 wedding pieces**, each designed and editable by chat: wedding website, invitation, save-the-date, event cards (haldi, mehendi, sangeet, ZAGS…), Instagram story / WhatsApp status, square post, welcome sign, order of ceremony, menu, table numbers, photo & hashtag sign, and thank-you card.
- **Template gallery:** 12 named templates per piece (Ashwem Dusk, Lisbon Letter, Maharani, Neva Monogram, Mogra Bloom, Haldi Sun, Noor Lantern, Starlit Sangeet, Assagao Portrait, Moscow Folk, Mehendi Ambi, Lotus Vows), plus 6 website templates. Every preview uses the couple's own names and date.
- **6 paper layouts** (classic frame, palace arch, editorial, monogram wreath, botanical border, photograph) and **3 website layouts** (romance, editorial, palace arch).
- **8 design worlds:** Konkan Sunset, Azulejo, Rajwada, Belaya Noch, Mogra, Gulmohar, Noor, Sangeet Night.
- **14 hand-drawn motifs**, with no AI images: Goan palms, azulejo, Mughal arch, silver birch, jasmine, marigold garland, jaali lattice, starlight, paisley, lotus, entwined rings, doves, Khokhloma berries, mandala.
- **Optional sacred invocations** (Shri Ganesh, Om, Ik Onkar, Bismillah, cross, Orthodox cross) are only ever added when the couple asks.
- **AI-first editing:** the chat knows which piece is open. “Make a menu”, “use the lotus motif”, “palace arch layout”, “write the menu in Russian”, “bigger names” and “table 7” all change that piece directly. The AI can only adjust whitelisted design fields, so the result always stays elegant.
- **Asset library:** each workspace gets a shared library of photographs, logos and monograms (Neon Object Storage, drag-and-drop) and the motif collection.
- **Multi-tenant workspaces:** one email can belong to many workspaces (personal or agency). Roles are owner, admin, designer (can edit), client and family (view only). Invitations are private join links, and a workspace switcher sits in the header.
- **Agencies:** weddings grouped by client, a brand kit (agency name, logo, signature on guest sites: “Designed by us”, “ours + yours” or none), and team management.
- **Export:** PNG at 3× resolution, and a print / save-as-PDF page for every piece.
- **Mobile-first studio:** chat is the main screen, and the design opens as a swipe-up sheet.
- **Support concierge:** a beating heart opens a romantic help card that continues privately on WhatsApp (+91 72186 78536) without looking like WhatsApp.

## Calendar & What's next (2026-12-08)

Festivelle remembers the days worth celebrating and suggests what to make for them.

- **Where:** a "What's next" panel on the studio home (top 3, main view only) and **`/studio/calendar`** (tab
  "What's next"): suggestions for the next 90 days, an agenda of the next 12 months (edit / dismiss / restore),
  sources and sync status, `.ics` import and manual dates. Calendar connections themselves are made on
  `/studio/settings/connections`; this page only links there.
- **Important dates** live in `important_dates` (one row per user × source × external id; kinds `birthday`,
  `anniversary`, `wedding`, `holiday`, `graduation`, `baby`, `housewarming`, `other`). Sources:
  - **Google Calendar / Outlook** through Composio (`src/lib/composio.ts`) — `GOOGLECALENDAR_EVENTS_LIST` on
    `primary` and the Birthdays calendar `addressbook#contacts@group.v.calendar.google.com` (next 12 months,
    `singleEvents`), `OUTLOOK_LIST_CALENDARS` + `OUTLOOK_GET_CALENDAR_VIEW` (default calendar + a "Birthdays" one).
    Max 4 pages × 250 per calendar; rows deleted in the calendar are pruned after a complete read.
  - **.ics**: upload an exported file (2 MB max, additive) or save a secret iCal link (`https://` or `webcal://`).
    The link is fetched by `src/lib/safe-fetch.ts`: https on 443 only, no credentials in the URL, every resolved IP
    checked against private/loopback/link-local/CGNAT/multicast/reserved ranges *at connect time* (no DNS
    rebinding), manual redirects (max 3, each re-checked), 10 s and 2 MB limits. Parser: `src/lib/ics.ts`
    (VEVENT, all-day dates, `RRULE:FREQ=YEARLY` incl. `UNTIL`, folding, escapes; cancelled events and
    `RECURRENCE-ID` overrides skipped).
  - **Contacts**: `contacts.birthday` / `contacts.anniversary`, only if the `contacts` table exists
    (`to_regclass` at runtime; name / user_id or workspace_id columns are detected).
  - **Past celebrations** (personal workspaces, owner): a past wedding → yearly anniversary; kids' party / birthday
    with an age → next birthday (birth year = party year − age); anniversary celebration with years → yearly.
  - **Manual** dates. Hand edits (`edited`) survive re-syncs; dismissed rows stay dismissed.
- **Classification** (`src/lib/date-classify.ts`): EN/RU keyword rules (plus common Indian terms) first, with the
  person's name pulled from the title ("Anna's birthday" → Anna). Only entries the rules can't place *and* that look
  personal (all-day or yearly, not meetings/travel/chores) go to the AI (`completeText`), **one batched call,
  max 30 titles per sync**, titles only; entries already asked are remembered (`calendar_sync.ai_asked`) and never
  sent twice.
- **Sync:** "Sync now" (`POST /api/calendar`, 6/hour) and the daily cron (`syncDue`: users with a connected calendar
  or an iCal link, not synced for 20 h, no new user started after 15 s, so the 60 s cron keeps room for the emails). Past celebrations and contacts are also
  refreshed on page views (twice a day at most). Status per source is in `calendar_sync.status`.
- **Suggestions** (`src/lib/recommend.ts`, pure): the user's dates + public holidays of their country
  (`fv-country` → IN / RU / international, `taxonomy.json`) + seasons, scored by closeness (best 2–6 weeks ahead),
  how much the day usually matters, what they've made before and milestone ages. Each gets 3 catalog templates
  for the occasion (holiday tags first; the user's styles and cultures and the region's cultures preferred;
  sample ages matched; diversified by culture/style/theme) and CTAs **Create invitation / Create website / Send a
  greeting** → `/start?template=…&product=invite|website&lang=…&holiday=…` (plain `<a>`, never prefetched,
  because `/start` creates a celebration).
- **"Coming up" emails** (`src/lib/lifecycle.ts`): ~3 weeks before an important date (window 19–21 days, so the
  one-email-a-day rule only delays it), and optionally 1 week before. Marketing rules apply: marketing consent
  (same rule as `mktOk`), `email_prefs.unsubscribed`, `email_prefs.coming_up` (default on) and
  `coming_up_week` (default off) — both switches in **Studio → Settings**. Never to the team, max one email per
  person per day, once per date (`reminder_log`), unsubscribe link in every mail. Uses `calendar_sync.email`
  (set when the user opens the studio).
- **API:** `POST /api/calendar` (sync now) · `POST /api/calendar/ics` (multipart `file` or JSON `{url}`) ·
  `DELETE /api/calendar/ics` (forget the link and its dates) · `POST /api/calendar/dates` ·
  `PATCH|DELETE /api/calendar/dates/<id>` (delete only for manual dates). All same-origin, signed-in, per-user.
- **Checks:** `npx jiti scripts/test-calendar.ts` (parser, classifier, scoring, template picks, URL safety; no
  network, no DB).
- **Not verified live:** the Composio response shapes for the calendar tools (parsed defensively), Outlook all-day
  dates across time zones (requested in Asia/Kolkata, Europe/Moscow or UTC by country), and real calendar data.

## What's built

| Area | What it does |
|---|---|
| **AI designer** (`src/lib/ai.ts`, `src/lib/designer.ts`) | **Free models only** (Experiential Labs GPT-6 Luna, then OpenRouter) run the whole conversation. It asks one warm question at a time in the couple's language, fills the wedding profile, writes the invitation wording and closing blessing in the guest language, polishes the love story, picks the design world, and carries out free-form edits. If AI is unavailable, a rule-based designer takes over automatically, so the app never breaks. |
| **Five design worlds** (`src/lib/themes.ts`) | Konkan Sunset, Azulejo, Rajwada, Belaya Noch, Mogra. Each has its own palette, gold-foil tones, falling petals (marigold for Rajwada, birch-white for Belaya Noch, and so on) and a line-art motif that draws itself. |
| **Studio** (`/studio/[id]`) | Glass chat panel with replies that fade in word by word, a heart typing indicator and spring-animated suggestion chips. Live canvas with a 3D-tilting invitation, blur cross-fades between design worlds, and Invitation / Save-the-date / Website tabs. |
| **Wedding website** (`/w/[slug]`) | Opens with a **sealed envelope** guests tap to open (wax seal with initials, flap, rising letter). Then a gold-foil hero, countdown, story, an animated events timeline, Goa travel notes, add-to-calendar, and an RSVP form with a heart burst on “yes”. |
| **Sending** | Email invitations (Resend), WhatsApp and Telegram share links, and a tilting printable / save-as-PDF invitation (`/w/[slug]/invite`). |
| **Live RSVPs** | Neon Realtime live SQL query. Replies appear in the studio as guests submit them. |
| **Admin console** (`/admin`) | Every wedding, owner, RSVP and guest count; AI and email status; open any couple's studio. |
| **Custom domains** | Vercel Domains API (`src/lib/vercel.ts`). `proxy.ts` routes a couple's domain to their site. |

Design system: champagne, blush, rose, wine and gold; Cormorant Garamond, Marck Script and Tiro Devanagari (with Cyrillic and Devanagari support). Animations use `motion` plus CSS: aurora, petals, foil shimmer, line drawing, scroll reveals. All animation respects `prefers-reduced-motion`.

## Admin access

- **akshay@lyvena.xyz** and **kseniia@festivelle.love** are permanent platform owners, hard-coded in `src/lib/admin.ts`,
  and both accounts hold the Neon Auth `admin` role.
- **Unlimited, forever:** owners never hit a paywall, AI limit, credit charge, watermark or hosting expiry — they can
  publish any package, use the Luxury editor and all video tiers, and their published sites never expire
  (`isUnlimitedId` in `src/lib/admin.ts`, used by AI metering and publishing).
- Admin is granted by either:
  1. the Neon Auth **`admin` role** (set with `neon neon-auth user set-role <user-id> --roles admin`); this is already set on akshay@lyvena.xyz's account; or
  2. an owner email that is **verified**, for example through “Continue with Google”.
- An unverified password sign-up using an owner email does *not* get admin, so the address can't be hijacked.
- Add more admins with `ADMIN_EMAILS` (comma-separated, verified emails only) or the Neon role.

## Neon services

Declared in `neon.ts` and provisioned with `neon deploy`:

- **Postgres** stores weddings, messages, guests and RSVPs (`scripts/migrate.mjs`), using the `@neondatabase/serverless` HTTP driver.
- **Auth** (Managed Better Auth) provides email/password and Google sign-in, plus roles.
- **Object Storage** keeps couples' photos in the private `assets` bucket, using presigned PUTs and signed reads.
- **Realtime** powers the live RSVP feed.
- **Functions**: `functions/calendar.ts` returns an `.ics` file of the wedding's events.

## Develop

```bash
npm install
neon deploy --env .env.local         # provisions services + pulls env
echo "NEON_AUTH_COOKIE_SECRET=$(openssl rand -base64 32)" >> .env.local
node --env-file=.env.local scripts/migrate.mjs
npm run dev
```

## Deploy (Vercel)

The GitHub repo `Akshay115/Festivelle-app` (single branch, `main`) is connected to the Vercel project `festivelle/festivelle-app` (the client's team; serves **hugs.festivelle.love**). Every push to `main` deploys it; results show as commit statuses on GitHub. (The old `lyvena/wedding-builder` project no longer exists.) Secrets that project needs but whose env we can't edit are read from Neon `settings.integrations` (AI, Sequenzy and Razorpay keys). Set `SITE_URL=https://festivelle.love` where you can (it's also the default). Environment variables live in Vercel (Production and Preview). For each new app domain:

```bash
neon neon-auth domain add https://<domain>
neon realtime enable --allowed-origin https://<domain>
```

**Handing over to the client:** in Vercel, go to Project → Settings → *Transfer Project*. In the Neon Console, go to Project settings → *Transfer*. Before transferring, add akshay@lyvena.xyz as a member of the client's Vercel team and Neon org so infrastructure access continues. In-app admin is unaffected, because it lives in the code and the database. Afterwards, rotate `NEON_AUTH_COOKIE_SECRET` and the API keys.

## Business model

1. **Freemium, paid per wedding:** designing is free; publishing costs **Celebration $79 / ₹4,999** or **Heritage $199 / ₹14,999**.
2. **Goa destination referrals**, likely the biggest line: venues, planners, photographers and decorators at 8–15% commission. Russian couples especially value a trusted, Russian-speaking guide to Goa.
3. **Printed invitation suites** through a Goan press.
4. **Planner seats (B2B):** Goa planners pay monthly to run their clients' sites and RSVPs.

## Data model

`saved_templates` (user × template), `inquiries` (newsletter / partner / contact submissions), `settings` (pricing + template curation JSON + `integrations`), `doc_versions`, `collab_signal`, `collab_presence`, `guest_photos`, guests (+ household, events, token, plus-ones), `orders`, `promos`, `partners`, `credits`, `ai_usage`, `weddings` (+ `tier`, `video_tier`, `activated_at`, `expires_at`, `subdomain`; occasion in `profile.occasion`), `workspaces`, `members` (workspace × user × role), `invites`, `weddings` (belong to a workspace, with an optional client name), `documents` (one per piece: kind, layout, design JSON), `assets` (workspace library), `messages`, `guests`, `rsvps`. Run `node --env-file=.env.local scripts/migrate.mjs`. It's idempotent and backfills workspaces and starter pieces for older data.

## Roadmap

- **Next:** guest management by household and by event (who's invited to which event), and comments and approvals for clients.

Resend production domain, streaming AI replies (to hide free-model latency), AI-generated motifs and illustrations, more languages (Konkani, Marathi, Punjabi, Tamil), WhatsApp Business API sending, server-side MP4 rendering for videos, and seating plans.
