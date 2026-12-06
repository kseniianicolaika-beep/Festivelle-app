# Festivelle — Data & Infrastructure Audit (sections 6–7 of the client brief)

*Prepared 6 December 2026 from the code, the project settings and the hosting accounts. Not legal advice: the Russian
and Indian conclusions below must be confirmed by lawyers in each country before any production change (brief §8).*

Seller and data controller / operator for all users: **SENORIA PRIVATE LIMITED** (India), CIN U55101GA2026PTC018395,
Plot No N-66, PH-IV, Verna Industrial Estate, Verna, Goa 403722, India · kseniia@festivelle.love.

## 1. Data flow

```mermaid
flowchart LR
  V[Visitor / host<br>browser] -->|pages| W[festivelle.love<br>Vercel CDN, static]
  W -->|forms: contact, newsletter, partners| A
  V -->|studio, sign-in, checkout| A[hugs.festivelle.love<br>Vercel Functions, iad1 Washington DC]
  G[Guest<br>no account] -->|invitation page, RSVP, photos| A
  A <-->|SQL| DB[(Neon Postgres<br>AWS us-east-2 Ohio)]
  A <-->|sign-in| AU[Neon Auth<br>us-east-2]
  A <-->|photos, files| S3[Neon Object Storage<br>AWS us-east-2]
  A -->|prompts, design text, names| AI1[Experiential Labs AI]
  A -->|fallback prompts| AI2[OpenRouter → model providers]
  A -->|emails, contacts| SQ[Sequenzy email]
  A -->|order, name, email, phone| RZ[Razorpay India]
  A -->|order, email| NP[NOWPayments crypto]
  V -->|after cookie consent| PH[PostHog EU Frankfurt]
  V -->|after cookie consent| HS[HubSpot US]
  V -->|cookie-free page views| VA[Vercel Web Analytics]
  SQ -.manual sync.-> HS
```

## 2. Inventory of systems (§6)

| System | Provider · location | What is stored / passes through | Who has access | Retention |
|---|---|---|---|---|
| Database (§6.1) | Neon, project `raspy-union-09496702`, **AWS us-east-2 (Ohio, USA)**, Postgres 18 | Accounts (via Neon Auth: name, email, password hash, sessions), workspaces/members, celebrations (names, dates, venues, story text), guests (name, email, phone, household), RSVPs, orders (email, amount, provider ref, phone for USD card payments), consents, email log/prefs, AI usage, inquiries (contact/partner forms), admin audit | Owner org (akshay@lyvena.xyz, admin), app service role; client team via app admin pages | Live data until deleted; guest data purged 12 months after a site expires (daily cron); Neon point-in-time history **6 hours** (`history_retention_seconds` 21600) — this is the only backup, same region |
| Auth | Neon Auth (Better Auth), same project/region | Email, name, password hash, sessions, OTP/magic-link tokens | As above | Until account deletion |
| File storage (§6.3) | Neon Object Storage (S3-compatible), **AWS us-east-2** | Host photos/videos, guest-uploaded photos, generated images | Private bucket; files served through signed/app URLs; size-limited, no SVG | Deleted with the celebration / guest purge |
| App hosting (§6.2) | Vercel team `festivelle`, project `festivelle-app`, **functions in iad1 (Washington DC, USA)**, global CDN edge | All request data passes through functions (forms, RSVPs, AI chat, checkout); no data stored on Vercel except **runtime logs** (Vercel keeps them ~1 day on Hobby/3 days Pro) and build artifacts | Vercel team members | Logs: provider default (short); app logs errors only, truncated, no bodies |
| Website hosting | Vercel project `web-times`, static, global CDN | No personal data stored; forms post to the app | — | — |
| AI (§6.4) | Experiential Labs (primary) · OpenRouter (fallback, routes to free third-party models — provider/country varies per request) | Chat messages, celebration text (names of hosts, dates, venue, story); images when the user asks for illustrations. **No guest lists are sent.** | Providers per their terms | Experiential Labs: per its terms (to confirm). **OpenRouter free models: some upstream providers log or train on prompts** |
| Payments (§6.5) | Razorpay (India) live · NOWPayments (crypto) · YooKassa code present, not configured | Razorpay: name, email, phone, amount, card/UPI data (card data never touches Festivelle). Festivelle stores only order id, amount, currency, status, provider reference, email | Razorpay dashboard: client | Festivelle: orders kept for accounting (Indian law: 8 years). Razorpay: per its policy |
| Email (§6.6) | Sequenzy (sending domain festivelle.sequenzymail.com) | Recipient email + name for sign-in codes, invitations/reminders to **guests**, notifications, lifecycle emails, newsletter list (hosts who opted in) | Sequenzy account (client) | Contacts until removed; email_log in DB |
| Analytics (§6.7) | PostHog **EU cloud** (after cookie consent, never on guest sites) · HubSpot portal 247936987 (US, after consent) · Vercel Web Analytics (cookie-free, aggregated) | PostHog: pseudonymous ids, page/feature events, user id after sign-in. HubSpot: tracking cookie, page views, form emails | Client accounts | Provider defaults |
| Bot protection | Cloudflare Turnstile (optional, site forms) | IP/browser signals | — | — |
| Geo lookup | Vercel edge header `x-vercel-ip-country` | Country code only, cookie `fv-country` (1 day) | — | 1 day |

Live counts (6 Dec 2026, aggregate only): 20 celebrations (4 in Russian), 1 guest, 0 RSVPs, 3 orders (0 in RUB), 0 consents
logged, 1 uploaded asset. **The amount of existing personal data is very small — this is the cheapest moment to change
the architecture.**

## 3. Third-party processor register

| Processor | Country of processing | Data | Access level | Role |
|---|---|---|---|---|
| Neon Inc. (on AWS) | USA (us-east-2) | All app data, files, auth | Full (infrastructure) | Processor |
| Vercel Inc. | USA (iad1) + global edge | Requests in transit, short logs | Transit | Processor |
| Experiential Labs | To confirm (USA likely) | Chat/design text, prompts, images | Per request | Processor |
| OpenRouter Inc. + upstream model providers | USA + varies | Prompt text (fallback) | Per request | Processor / sub-processors |
| Sequenzy | To confirm (EU/US) | Emails, names of hosts and guests | Contact list | Processor |
| Razorpay Software Pvt Ltd | India | Payer name, email, phone, payment data | Payments | Independent controller for payment data |
| NOWPayments | EU (to confirm) | Order id, email | Payments | Processor / independent |
| PostHog Inc. | EU (Frankfurt) | Pseudonymous analytics | Analytics | Processor |
| HubSpot Inc. | USA | Tracking + form emails | CRM | Processor |
| Cloudflare (Turnstile) | Global | IP/browser signals | Anti-bot | Processor |

Data processing agreements: all of these publish standard DPAs; signing/accepting them in each dashboard is an owner task.

## 4. Russian users — current state and assessment (§5)

- **What is collected from Russian users:** the same as everyone (account, celebration, guests, photos, payments). Their
  data is **initially recorded in the USA** (Neon us-east-2) — no Russian database exists.
- **Localisation (152-FZ, art. 18 part 5, strengthened from 1 July 2025):** an operator collecting personal data of
  Russian citizens, including via the internet, must perform recording, systematisation, accumulation, storage and
  updating using databases located in Russia. Our reading: because the site actively targets Russian users (Russian
  version, RUB prices), Festivelle falls under it even though SENORIA is an Indian company. **Current setup does not
  comply.** Fines for localisation breaches were raised substantially in 2025 (turnover-based for repeat breaches);
  Roskomnadzor can also restrict access to the site in Russia.
- **Cross-border transfer:** after primary recording in Russia, data may be transferred abroad only after notifying
  Roskomnadzor; India is not a party to Convention 108, so a transfer impact assessment is needed and Roskomnadzor may
  restrict the transfer. The operator must also file an operator notification with Roskomnadzor.
- **Separate consent:** 152-FZ requires a separate consent document for personal-data processing (done in this release:
  separate mandatory checkbox + consent log with version and time) and separate marketing consent (done).
- **Conclusion:** separate Russian infrastructure **is required** if Festivelle keeps selling to Russia. Alternative is
  to stop targeting Russian residents (not the business plan).

## 5. Proposed architecture (for approval — nothing below has been built)

1. **Russian data node:** a managed Postgres + S3 in Russia (Yandex Cloud, Selectel or VK Cloud), holding accounts,
   celebrations, guests and files of users who sign up from Russia (by IP country at sign-up + declared country).
2. **Routing:** the app decides the "home region" of each workspace at creation (RU / global) and stores it in the global
   DB as a pointer only (workspace id + region, no personal data). All reads/writes for an RU workspace go to the RU DB.
   Guests of an RU celebration are written to the RU DB too.
3. **Sign-in for RU users:** Neon Auth stores email + password hash in the USA, so RU accounts need an auth store in
   Russia as well (Better Auth self-hosted on the RU database, run from the app).
4. **AI and email for RU users:** primary recording happens in Russia first; only the minimum text needed is sent to
   AI/email providers abroad, covered by the cross-border notification. Consider a Russian AI/email provider later.
5. **Existing RU users (4 celebrations, 0 paid RUB orders):** export → import into the RU node, then delete from the US
   database. Tiny volume; can be done in an hour once approved.
6. **Payments in RUB:** to be added later (owner decision 6 Dec 2026); the seller is SENORIA in every case.

Cost estimate: Yandex Cloud / Selectel managed Postgres + object storage ≈ 3–8 thousand ₽/month at this scale.

## 6. Consolidated list of changes

### Done in this release (code only, no database or infrastructure changes)
- SENORIA PRIVATE LIMITED as the sole seller everywhere (website footer, company page, all legal documents, checkout,
  receipts); the previous Russian seller removed. PAN intentionally not published.
- New legal texts in EN (adapted for India) and RU (adapted for Russia): Public Offer, Terms of Use, Privacy Policy,
  Personal Data Policy and consent, Refund Policy, Service Delivery Policy, Complaints — **drafts pending lawyer review**.
- Checkout currency decided by location only (IN → INR, RU → RUB, other → USD), never by site language.
- Separate mandatory personal-data consent and optional marketing consent with version + time log; marketing withdrawal.
- Guest names/emails/phones hidden from public pages by default; host visibility control; guest data request form.
- MAX messenger on Russian invitation pages; studio and AI Creator in Russian following the site language; every
  template shown in the site's language.

### Needs approval before implementation (brief §8)
1. Russian data node + routing (section 5) and migration of the 4 existing RU celebrations.
2. Roskomnadzor operator notification + cross-border transfer notification (lawyer).
3. Replace OpenRouter free models with a paid provider that offers zero data retention (privacy promise).
4. Longer, separate-region database backups (Neon paid plan: 7–30 days history) — currently 6 hours.
5. Sign DPAs with each processor; appoint and name the Grievance Officer; add GSTIN when issued.
6. Russian payment method (later).

## 7. Checklist for the lawyers (India and Russia)

1. Russian localisation (ч. 5 ст. 18 152-ФЗ), Roskomnadzor operator and cross-border notifications (ст. 12, ст. 22).
2. Taxes: GST registration/charging (GSTIN still empty); Russian VAT for foreign e-service providers (ст. 174.2 НК); whether 54-ФЗ receipts apply.
3. Refunds: 14-day "unused plan" rule (India); "actual costs incurred" under ст. 32 ЗоЗПП (Russia); reference to ст. 26.1 ЗоЗПП for a service.
4. Liability: EN offer caps liability at the amount paid (with Consumer Protection Act carve-out); RU offer has no cap (ст. 400 ГК, ст. 16 ЗоЗПП).
5. Who is responsible for guest data the host enters (DPDP incl. personal/domestic exemption; 152-ФЗ).
6. Grievance Officer name (E-Commerce Rules 2020, IT Rules 2021) and timelines (48 h / 1 month IN; 10 days RU; 10+5 working days for 152-ФЗ requests).
7. Jurisdiction: courts at Goa + consumer commissions (EN); ст. 1212 ГК and ст. 17 ЗоЗПП for a foreign seller (RU).
8. Russian consent as a separate document (from 01.09.2025) and how Russian users pay before a RUB method exists.
9. AI-generated content and takedown wording under the IT Rules 2021.

Choices made in the drafts that the lawyers should confirm: minimum age 18, 15 days' notice of changes, messages kept up
to 3 years, purchase records about 8 years (India), deletion within 30 days.
