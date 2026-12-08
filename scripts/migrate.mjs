// Idempotent schema migration. Run: node --env-file=.env.local scripts/migrate.mjs
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL missing");
const sql = neon(url);

const statements = [
  `CREATE TABLE IF NOT EXISTS saved_templates (
    user_id text NOT NULL,
    template_id text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, template_id)
  )`,
  `CREATE TABLE IF NOT EXISTS inquiries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kind text NOT NULL CHECK (kind IN ('newsletter','partner','contact')),
    email text NOT NULL,
    name text,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS weddings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id text NOT NULL,
    slug text UNIQUE NOT NULL,
    profile jsonb NOT NULL DEFAULT '{}'::jsonb,
    theme text NOT NULL DEFAULT 'konkan-sunset',
    step int NOT NULL DEFAULT 0,
    published boolean NOT NULL DEFAULT false,
    plan text NOT NULL DEFAULT 'free',
    custom_domain text UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS weddings_owner_idx ON weddings(owner_id)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    role text NOT NULL CHECK (role IN ('user','assistant')),
    content text NOT NULL,
    chips jsonb NOT NULL DEFAULT '[]'::jsonb,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp()
  )`,
  `CREATE INDEX IF NOT EXISTS messages_wedding_idx ON messages(wedding_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS guests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    name text NOT NULL,
    email text,
    status text NOT NULL DEFAULT 'added',
    sent_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (wedding_id, email)
  )`,
  `CREATE TABLE IF NOT EXISTS rsvps (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    guest_name text NOT NULL,
    email text,
    attending boolean NOT NULL,
    party_size int NOT NULL DEFAULT 1,
    message text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS rsvps_wedding_idx ON rsvps(wedding_id, created_at DESC)`,

  // ── Multi-tenancy: workspaces (personal or agency); one email can belong to many ──
  `CREATE TABLE IF NOT EXISTS workspaces (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    kind text NOT NULL DEFAULT 'personal' CHECK (kind IN ('personal','agency')),
    brand jsonb NOT NULL DEFAULT '{}'::jsonb,
    plan text NOT NULL DEFAULT 'free',
    created_by text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS members (
    workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id text NOT NULL,
    email text NOT NULL,
    role text NOT NULL CHECK (role IN ('owner','admin','designer','client','family')),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (workspace_id, user_id)
  )`,
  `CREATE INDEX IF NOT EXISTS members_user_idx ON members(user_id)`,
  `CREATE TABLE IF NOT EXISTS invites (
    token text PRIMARY KEY,
    workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    email text NOT NULL,
    role text NOT NULL,
    invited_by text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    accepted_at timestamptz
  )`,
  `ALTER TABLE weddings ADD COLUMN IF NOT EXISTS workspace_id uuid REFERENCES workspaces(id) ON DELETE CASCADE`,
  `ALTER TABLE weddings ADD COLUMN IF NOT EXISTS client_name text`,
  `CREATE INDEX IF NOT EXISTS weddings_ws_idx ON weddings(workspace_id)`,

  // ── Pieces: every invitation, sign, menu, story or website is a document with a template + design ──
  `CREATE TABLE IF NOT EXISTS documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    kind text NOT NULL,
    layout text NOT NULL,
    design jsonb NOT NULL DEFAULT '{}'::jsonb,
    position int NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS documents_wedding_idx ON documents(wedding_id, position)`,

  // ── Asset library (per workspace, optionally tied to a wedding) ──
  `CREATE TABLE IF NOT EXISTS assets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    wedding_id uuid REFERENCES weddings(id) ON DELETE SET NULL,
    key text NOT NULL UNIQUE,
    name text,
    kind text NOT NULL DEFAULT 'photo' CHECK (kind IN ('photo','logo','other')),
    content_type text,
    size int,
    created_by text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS assets_ws_idx ON assets(workspace_id, created_at DESC)`,

  // ── Commerce: packages, hosting windows, subdomains, orders, promos, partners, AI credits, settings ──
  `ALTER TABLE weddings ADD COLUMN IF NOT EXISTS tier text`,
  `ALTER TABLE weddings ADD COLUMN IF NOT EXISTS video_tier text`,
  `ALTER TABLE weddings ADD COLUMN IF NOT EXISTS activated_at timestamptz`,
  `ALTER TABLE weddings ADD COLUMN IF NOT EXISTS expires_at timestamptz`,
  `ALTER TABLE weddings ADD COLUMN IF NOT EXISTS subdomain text UNIQUE`,
  `CREATE TABLE IF NOT EXISTS settings (
    key text PRIMARY KEY,
    value jsonb NOT NULL,
    updated_by text,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS partners (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    category text NOT NULL,
    city text,
    url text,
    blurb text,
    offer text,
    listing text NOT NULL DEFAULT 'free' CHECK (listing IN ('free','featured','sponsored')),
    ref_code text UNIQUE NOT NULL,
    commission_pct numeric NOT NULL DEFAULT 10,
    contact_email text,
    agreement text,
    active boolean NOT NULL DEFAULT true,
    clicks int NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS promos (
    code text PRIMARY KEY,
    percent_off int NOT NULL DEFAULT 0 CHECK (percent_off BETWEEN 0 AND 100),
    max_uses int,
    uses int NOT NULL DEFAULT 0,
    expires_at timestamptz,
    partner_id uuid REFERENCES partners(id) ON DELETE SET NULL,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id text NOT NULL,
    email text,
    wedding_id uuid REFERENCES weddings(id) ON DELETE SET NULL,
    product text NOT NULL,
    description text NOT NULL,
    currency text NOT NULL,
    amount_minor int NOT NULL,
    list_minor int NOT NULL,
    promo_code text,
    partner_id uuid REFERENCES partners(id) ON DELETE SET NULL,
    commission_minor int NOT NULL DEFAULT 0,
    provider text NOT NULL,
    provider_ref text,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','refunded')),
    paid_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS orders_user_idx ON orders(user_id, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS orders_ref_idx ON orders(provider, provider_ref)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS refund_ref text`,
  `ALTER TABLE promos ADD COLUMN IF NOT EXISTS owner_user_id text`,
  `CREATE UNIQUE INDEX IF NOT EXISTS promos_owner_idx ON promos(owner_user_id) WHERE owner_user_id IS NOT NULL`,
  `CREATE TABLE IF NOT EXISTS email_log (
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    kind text NOT NULL,
    sent_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (wedding_id, kind)
  )`,
  `CREATE TABLE IF NOT EXISTS email_prefs (
    email text PRIMARY KEY,
    unsubscribed boolean NOT NULL DEFAULT false,
    anniversary boolean NOT NULL DEFAULT false,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS credits (
    user_id text PRIMARY KEY,
    balance int NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS ai_usage (
    user_id text NOT NULL,
    day date NOT NULL DEFAULT current_date,
    kind text NOT NULL DEFAULT 'text',
    n int NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day, kind)
  )`,

  // ── Guests 2.0 (fork C): households, per-event invites, personal links, meals, plus-ones, reminders, guest gallery ──
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS household text`,
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS phone text`,
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS token text UNIQUE`,
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS events text[]`,
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS plus_ones int NOT NULL DEFAULT 0`,
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS lang text`,
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS notes text`,
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS reminded_at timestamptz`,
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS opened_at timestamptz`,
  `ALTER TABLE rsvps ADD COLUMN IF NOT EXISTS guest_id uuid REFERENCES guests(id) ON DELETE SET NULL`,
  `ALTER TABLE rsvps ADD COLUMN IF NOT EXISTS events jsonb`,
  `ALTER TABLE rsvps ADD COLUMN IF NOT EXISTS meal text`,
  `ALTER TABLE rsvps ADD COLUMN IF NOT EXISTS dietary text`,
  `ALTER TABLE rsvps ADD COLUMN IF NOT EXISTS plus_one_name text`,
  `CREATE TABLE IF NOT EXISTS guest_photos (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    key text NOT NULL UNIQUE,
    uploader text,
    caption text,
    approved boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS guest_photos_w_idx ON guest_photos(wedding_id, created_at DESC)`,

  // ── Visual editor (fork A): quiet edit messages in the chat + per-piece version history for undo/redo ──
  `ALTER TABLE messages ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'chat'`,
  `CREATE TABLE IF NOT EXISTS doc_versions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    layout text NOT NULL,
    design jsonb NOT NULL,
    label text,
    created_by text,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp()
  )`,
  `CREATE INDEX IF NOT EXISTS doc_versions_doc_idx ON doc_versions(document_id, created_at DESC)`,

  // ── Live collaboration: a per-celebration change signal (bumped by triggers) + presence ──
  `CREATE TABLE IF NOT EXISTS collab_signal (
    wedding_id uuid PRIMARY KEY REFERENCES weddings(id) ON DELETE CASCADE,
    version bigint NOT NULL DEFAULT 0,
    at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS collab_presence (
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    user_id text NOT NULL,
    name text NOT NULL,
    color text NOT NULL,
    path text,
    doc_id uuid,
    seen_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (wedding_id, user_id)
  )`,
  `CREATE OR REPLACE FUNCTION collab_bump() RETURNS trigger LANGUAGE plpgsql AS $$
   DECLARE wid uuid;
   BEGIN
     IF TG_TABLE_NAME = 'weddings' THEN wid := NEW.id;
     ELSIF TG_OP = 'DELETE' THEN wid := OLD.wedding_id;
     ELSE wid := NEW.wedding_id; END IF;
     INSERT INTO collab_signal (wedding_id, version, at) VALUES (wid, 1, now())
     ON CONFLICT (wedding_id) DO UPDATE SET version = collab_signal.version + 1, at = now();
     RETURN NULL;
   END $$`,
  `DROP TRIGGER IF EXISTS collab_documents ON documents`,
  `CREATE TRIGGER collab_documents AFTER INSERT OR UPDATE OR DELETE ON documents FOR EACH ROW EXECUTE FUNCTION collab_bump()`,
  `DROP TRIGGER IF EXISTS collab_messages ON messages`,
  `CREATE TRIGGER collab_messages AFTER INSERT ON messages FOR EACH ROW EXECUTE FUNCTION collab_bump()`,
  `DROP TRIGGER IF EXISTS collab_weddings ON weddings`,
  `CREATE TRIGGER collab_weddings AFTER UPDATE ON weddings FOR EACH ROW WHEN (OLD.profile IS DISTINCT FROM NEW.profile OR OLD.theme IS DISTINCT FROM NEW.theme OR OLD.published IS DISTINCT FROM NEW.published) EXECUTE FUNCTION collab_bump()`,

  // ── Security hardening (2026-12-01) ──
  `CREATE TABLE IF NOT EXISTS rate_limits (
    bucket text NOT NULL,
    window_start timestamptz NOT NULL,
    n int NOT NULL DEFAULT 0,
    PRIMARY KEY (bucket, window_start)
  )`,
  `ALTER TABLE invites ADD COLUMN IF NOT EXISTS expires_at timestamptz`,
  `ALTER TABLE invites ALTER COLUMN expires_at SET DEFAULT now() + interval '14 days'`,
  `UPDATE invites SET expires_at = created_at + interval '14 days' WHERE expires_at IS NULL`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS promo_claimed boolean NOT NULL DEFAULT false`,

  // ── Compliance (2026-12-01): seller per order, accepted terms, consent log, admin audit log ──
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS seller text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS terms_version text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz`,
  `CREATE TABLE IF NOT EXISTS consents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kind text NOT NULL,
    user_id text,
    email text,
    wedding_id uuid REFERENCES weddings(id) ON DELETE CASCADE,
    version text NOT NULL,
    source text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS consents_email_idx ON consents(email)`,
  `CREATE INDEX IF NOT EXISTS consents_user_idx ON consents(user_id)`,
  `CREATE TABLE IF NOT EXISTS admin_audit (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id text NOT NULL,
    admin_email text,
    action text NOT NULL,
    target text,
    details jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS admin_audit_at_idx ON admin_audit(created_at DESC)`,

  // ── Festivelle for Slack (business workspaces) ──
  `CREATE TABLE IF NOT EXISTS slack_installs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL UNIQUE REFERENCES workspaces(id) ON DELETE CASCADE,
    team_id text NOT NULL UNIQUE,
    team_name text,
    bot_token text NOT NULL,
    bot_user_id text,
    channel_id text,
    installed_by text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS team_people (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name text NOT NULL,
    email text,
    slack_user_id text,
    birthday_day int CHECK (birthday_day BETWEEN 1 AND 31),
    birthday_month int CHECK (birthday_month BETWEEN 1 AND 12),
    work_start date,
    celebrate_birthday boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS team_people_email_idx ON team_people(workspace_id, lower(email)) WHERE email IS NOT NULL`,
  `CREATE TABLE IF NOT EXISTS slack_posts (
    person_id uuid NOT NULL REFERENCES team_people(id) ON DELETE CASCADE,
    kind text NOT NULL,
    day date NOT NULL,
    PRIMARY KEY (person_id, kind, day)
  )`,
  `CREATE TABLE IF NOT EXISTS card_signatures (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    doc_id uuid REFERENCES documents(id) ON DELETE SET NULL,
    author_name text NOT NULL,
    message text NOT NULL,
    slack_user_id text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS card_signatures_slack_idx ON card_signatures(wedding_id, slack_user_id) WHERE slack_user_id IS NOT NULL`,
  `ALTER TABLE rsvps ADD COLUMN IF NOT EXISTS slack_user_id text`,

  // ── Printed invitations (Gelato / Prodigi) ──
  `ALTER TABLE guests ADD COLUMN IF NOT EXISTS address jsonb`,
  `CREATE TABLE IF NOT EXISTS print_orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    doc_id uuid REFERENCES documents(id) ON DELETE SET NULL,
    user_id text NOT NULL,
    provider text,
    product jsonb NOT NULL DEFAULT '{}'::jsonb,
    quantity int NOT NULL DEFAULT 1,
    ship_to jsonb,
    recipients jsonb,
    file_url text,
    quote jsonb,
    price numeric(12,2),
    currency text,
    order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
    provider_order_id text,
    status text NOT NULL DEFAULT 'quoted' CHECK (status IN ('requested','quoted','paid','submitted','in_production','shipped','delivered','cancelled','failed')),
    tracking jsonb,
    notes text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS print_orders_wedding_idx ON print_orders(wedding_id, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS print_orders_provider_idx ON print_orders(provider, provider_order_id)`,
  // ── RSVP phone (2026-12-08): optional, shown to hosts in the guest list and CSV export only ──
  `ALTER TABLE rsvps ADD COLUMN IF NOT EXISTS phone text`,
  // Contacts: a workspace's address book (manual, CSV, vCard, Google / Outlook via Composio). One row per e-mail.
  `CREATE TABLE IF NOT EXISTS contacts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name text NOT NULL,
    email text,
    phone text,
    groups text[] NOT NULL DEFAULT '{}',
    birthday date,
    anniversary date,
    notes text,
    source text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','csv','vcard','google','outlook','rsvp')),
    unsubscribed_at timestamptz,
    created_by text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS contacts_ws_email_uidx ON contacts(workspace_id, lower(email)) WHERE email IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS contacts_ws_name_idx ON contacts(workspace_id, lower(name))`,
  `CREATE INDEX IF NOT EXISTS contacts_groups_idx ON contacts USING gin(groups)`,
  // Recipients who clicked "unsubscribe" in a host's invitation: never e-mailed again by that workspace.
  `CREATE TABLE IF NOT EXISTS mail_unsubscribes (
    workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    email text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (workspace_id, email)
  )`,
  // Mass invitations: one job per send, one item per recipient, processed in small batches (request, page poll, daily cron).
  `CREATE TABLE IF NOT EXISTS mail_jobs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id uuid NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    created_by text NOT NULL,
    sender text NOT NULL CHECK (sender IN ('festivelle','gmail','outlook')),
    subject text NOT NULL,
    body text NOT NULL,
    button text NOT NULL DEFAULT '',
    lang text NOT NULL DEFAULT 'en',
    origin text NOT NULL,
    status text NOT NULL DEFAULT 'running' CHECK (status IN ('running','paused','done','cancelled')),
    note text,
    total int NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS mail_jobs_wedding_idx ON mail_jobs(wedding_id, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS mail_jobs_running_idx ON mail_jobs(status) WHERE status = 'running'`,
  `CREATE TABLE IF NOT EXISTS mail_job_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id uuid NOT NULL REFERENCES mail_jobs(id) ON DELETE CASCADE,
    guest_id uuid REFERENCES guests(id) ON DELETE SET NULL,
    email text NOT NULL,
    name text NOT NULL,
    status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sending','sent','failed','skipped')),
    attempts int NOT NULL DEFAULT 0,
    error text,
    sent_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (job_id, email)
  )`,
  `CREATE INDEX IF NOT EXISTS mail_job_items_queue_idx ON mail_job_items(job_id, status)`,
  `CREATE INDEX IF NOT EXISTS mail_job_items_sent_idx ON mail_job_items(sent_at) WHERE status = 'sent'`,

  // ── Calendar & "What's next" (2026-12-08): important dates from calendars, .ics, contacts, past celebrations ──
  `CREATE TABLE IF NOT EXISTS important_dates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid REFERENCES workspaces(id) ON DELETE SET NULL,
    user_id text NOT NULL,
    title text NOT NULL,
    person text,
    kind text NOT NULL DEFAULT 'other' CHECK (kind IN ('birthday','anniversary','wedding','holiday','graduation','baby','housewarming','other')),
    date date NOT NULL,
    yearly boolean NOT NULL DEFAULT false,
    source text NOT NULL CHECK (source IN ('google','outlook','ics','manual','contacts','celebration')),
    external_id text NOT NULL,
    dismissed boolean NOT NULL DEFAULT false,
    edited boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, source, external_id)
  )`,
  `CREATE INDEX IF NOT EXISTS important_dates_user_idx ON important_dates(user_id, date)`,
  `CREATE TABLE IF NOT EXISTS calendar_sync (
    user_id text PRIMARY KEY,
    workspace_id uuid REFERENCES workspaces(id) ON DELETE SET NULL,
    email text,
    country text,
    lang text,
    ics_url text,
    connected boolean NOT NULL DEFAULT false,
    status jsonb NOT NULL DEFAULT '{}'::jsonb,
    ai_asked text[] NOT NULL DEFAULT '{}',
    synced_at timestamptz,
    local_at timestamptz,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS calendar_sync_due_idx ON calendar_sync(synced_at) WHERE connected OR ics_url IS NOT NULL`,
  // "Coming up" reminder emails are about a date, not a celebration, so they get their own once-only log.
  `CREATE TABLE IF NOT EXISTS reminder_log (
    email text NOT NULL,
    kind text NOT NULL,
    sent_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (email, kind)
  )`,
  `CREATE INDEX IF NOT EXISTS reminder_log_sent_idx ON reminder_log(email, sent_at DESC)`,
  `ALTER TABLE email_prefs ADD COLUMN IF NOT EXISTS coming_up boolean NOT NULL DEFAULT true`,
  `ALTER TABLE email_prefs ADD COLUMN IF NOT EXISTS coming_up_week boolean NOT NULL DEFAULT false`,
];

for (const s of statements) await sql.query(s);

// Backfill: every existing wedding owner gets a personal workspace; weddings move into it.
const owners = await sql.query(`SELECT DISTINCT owner_id FROM weddings WHERE workspace_id IS NULL`);
for (const { owner_id } of owners) {
  const [u] = await sql.query(`SELECT email, name FROM neon_auth."user" WHERE id::text = $1`, [owner_id]).catch(() => [{}]);
  const email = u?.email ?? "";
  let [m] = await sql.query(`SELECT m.workspace_id FROM members m JOIN workspaces w ON w.id = m.workspace_id WHERE m.user_id = $1 AND w.kind = 'personal' LIMIT 1`, [owner_id]);
  if (!m) {
    const [w] = await sql.query(`INSERT INTO workspaces (name, kind, created_by) VALUES ($1, 'personal', $2) RETURNING id`, [`${u?.name || email.split("@")[0] || "My"}'s weddings`, owner_id]);
    await sql.query(`INSERT INTO members (workspace_id, user_id, email, role) VALUES ($1, $2, $3, 'owner')`, [w.id, owner_id, email]);
    m = { workspace_id: w.id };
  }
  await sql.query(`UPDATE weddings SET workspace_id = $1 WHERE owner_id = $2 AND workspace_id IS NULL`, [m.workspace_id, owner_id]);
}

// Backfill: weddings without pieces get the starter set.
const bare = await sql.query(`SELECT id, theme FROM weddings w WHERE NOT EXISTS (SELECT 1 FROM documents d WHERE d.wedding_id = w.id)`);
for (const w of bare) {
  await sql.query(
    `INSERT INTO documents (wedding_id, kind, layout, position) VALUES ($1,'invite','classic',0), ($1,'website','romance',1), ($1,'save','classic',2)`,
    [w.id],
  );
}
console.log(`✓ migrated (${statements.length} statements, ${owners.length} workspaces backfilled, ${bare.length} weddings seeded)`);
