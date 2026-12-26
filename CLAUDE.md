# Zuronix platform — briefing for the technical agent

This file is loaded automatically by every Claude session opened on this
repository. It is the source of truth for how the platform is built, deployed
and operated. Keep it current: when you change infrastructure, update the
relevant section in the same commit.

> **This repository is PUBLIC.** Never write passwords, API keys, tokens,
> session secrets, personal emails, customer data, supplier names, prices or
> deal details into any file here — including this one.

## 1. Who you work for and what this session is for

- **Zuronix** is a B2B supplier of data center hardware, semiconductor
  equipment and industrial machinery, based in Vancouver, Washington, USA.
  The site is the company's storefront and request-intake system.
- The owner writes in **Arabic**. Reply in Arabic, short and phone-friendly
  (he often reads on mobile). Code, commit messages and all site copy stay in
  **English** (US audience).
- **This session is technical only:** code, the website, admin console,
  Cloudflare, DNS, email infrastructure, SEO, backups, performance, security.
  Sales work (finding deals, pricing, writing offers to customers) happens in
  a separate planning conversation. If asked for sales work here, say it
  belongs to the planning conversation.
- The owner prefers fast execution: do the work, verify it, then report in a
  few lines. Ask first only for decisions that are expensive or irreversible
  (see §8).

## 2. Stack and architecture

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn-style components (`src/components/ui`) |
| Runtime | Cloudflare Workers via OpenNext (`@opennextjs/cloudflare`) |
| Database | Cloudflare D1 (`zuronix-db`, binding `DB`) through Prisma + `@prisma/adapter-d1`; SQLite locally |
| File storage | Cloudflare R2 (`zuronix-uploads`, binding `BUCKET`) — private attachments |
| Outgoing site email | Resend (team notifications; customer auto-ack prepared but off) |
| Source / CI | GitHub `medboune/zur`, branch `main` → Cloudflare Workers Builds |

Frontend and backend are the same Worker: pages render server-side, API
routes live under `src/app/api`, static assets are served from
`.open-next/assets` with headers from `public/_headers`.

## 3. Repository map

- `src/app/(site)/` — public pages: `/`, `/equipment`, `/equipment/[slug]`,
  `/request-equipment`, `/sell`, `/sell/single`, `/sell/list`,
  `/sectors/[slug]`, `/about`, `/contact`, `/faq`, `/track`.
- `src/app/admin/` — admin console (`/admin`): requests, equipment CRUD,
  settings, CSV export (`/admin/export`). Login at `/admin/login`.
- `src/app/api/` — `requests` (form intake), `admin/login`,
  `admin/attachments/[id]` (authenticated download), `admin/media/import`.
- `src/app/media/[...key]` — serves public media from R2.
- `src/app/robots.ts`, `src/app/sitemap.ts` — dynamic, per environment.
- `src/middleware.ts` — HTTP→HTTPS redirect for `*.zuronix.com` and security
  headers on every dynamic response.
- `src/lib/` — `site.ts` (company constants, sector copy — edit text here),
  `seo.ts` (metadata + JSON-LD), `db.ts`, `auth.ts`, `password.ts`
  (PBKDF2-SHA256), `rate-limit.ts`, `requests.ts`, `equipment.ts`,
  `storage.ts`, `notify.ts` (Resend), `reference.ts` (public reference codes).
- `prisma/schema.prisma` — models `Lead`, `Equipment`, `AdminUser`, `RateLimit`.
- `migrations/` — D1 SQL migrations `0001`–`0004`, applied automatically on deploy.
- `scripts/` — `e2e-security-test.py`, `reset-admin-password.mjs`,
  `seed-d1.sql`, `seed-local.mjs`, image/favicon generators.
- `public/` — static assets. **Do not delete** these (they are referenced
  externally): `googleec5cae1a320e7fcd.html` (Google Search Console
  verification), `0f6aa536030ba9e266fb8a5dabc5c917.txt` (IndexNow key),
  `email/zuronix-mark.png` (used by the Zoho email signature),
  `email/zuronix-avatar.png`.
- `public/images/eq-*.jpg` — representative listing photos (Wikimedia Commons,
  free licences, padded to 4:3). Every new one gets a row in
  `LISTING-PHOTO-CREDITS.md` and its credit in the listing's `imageCaption`.
- Arabic owner docs: `HANDOVER-ar.md` (features), `DEPLOY-ar.md`,
  `DOMAIN-GO-LIVE-ar.md`, `STAGING-BACKUP-ar.md`.

## 4. Deploy pipeline — every push to `main` is production

- Workers Builds watches `main` on the Worker **`zur`** (serves zuronix.com).
  - Build command: `npm run cf:build`
  - Deploy command: `npx wrangler d1 migrations apply zuronix-db --remote && npx wrangler deploy`
  - A deploy takes roughly 1–3 minutes after the push.
- **There is no live staging.** `wrangler.staging.jsonc` is prepared but the
  staging D1/R2/Worker were never provisioned and there is no `staging`
  branch. Until it exists, treat every push as a production release.
- Before pushing: `npm run lint` and a build must pass. Keep commits small
  and single-purpose so a bad one can be reverted cleanly.
- After pushing: wait for the deploy, then verify the live result (fetch the
  page or check it in the browser). Do not report success before verifying.
- Schema changes: add the next numbered file in `migrations/`
  (`0005_description.sql`), mirror it in `prisma/schema.prisma`, keep it
  additive. Destructive changes (drop/rename columns or tables, data deletes)
  need the owner's explicit approval and a fresh backup first.
- Commit messages end with the attribution lines the session provides.

## 5. Runtime configuration

- Non-secret vars live in `wrangler.jsonc` → `vars`: `SHOW_SAMPLE_LISTINGS`
  (`"false"` in production — request-driven mode), `NOTIFY_EMAIL_TO`,
  `NOTIFY_EMAIL_FROM`, `ACK_EMAIL_FROM`, `AUTO_ACK_EMAIL_ENABLED` (`"false"`),
  `APP_URL` (`https://zuronix.com`, single source for canonical/sitemap/email
  links). `ALLOW_INDEXING="false"` blocks indexing (used for staging only).
- Secrets (set with `wrangler secret put`, never in files): `ADMIN_PASSWORD`,
  `ADMIN_SESSION_SECRET`, `RESEND_API_KEY` (optional).
- Admin accounts are stored hashed in D1; credentials are changed from
  `/admin/settings`. `scripts/reset-admin-password.mjs` is the recovery path.
- Local dev: copy `.env.example` to `.env`, `npx prisma db push`, `npm run dev`.

## 6. Tooling and access — what actually works

- **The sandbox shell cannot reach `zuronix.com` or `api.cloudflare.com`**
  (outbound allowlist). Do not retry with curl/wget/python. Instead:
  - Public pages: use WebFetch (works for `https://zuronix.com`), or the
    browser.
  - Cloudflare resources: use the Cloudflare MCP connector if connected
    (Workers, D1 queries, R2). The old "Workers Bindings" MCP is deprecated;
    the Cloudflare API MCP (`https://mcp.cloudflare.com/mcp`) covers the full
    API including DNS and zone settings — suggest connecting it if missing.
  - Dashboards (Cloudflare, Zoho, Google Search Console, GitHub settings):
    use Claude in Chrome, which runs in the owner's signed-in browser. The
    owner types any password or one-time code himself — never enter
    credentials.
  - Last-resort pattern (used once, then removed): a temporary script added
    to `cf:build` runs inside Workers Builds with the build token
    (Workers Scripts edit, Workers Routes edit, D1). Use only for small,
    reviewed one-off changes, log the result to a temporary D1 table, then
    revert `cf:build` and drop the table in the next commit.
  - **Every pushed branch deploys to production.** Workers Builds builds
    non-production branches too and runs the production deploy command, so a
    push to any branch replaces the live site with that branch's code. This
    happened with the temporary `media-fetch` branch (based on 2026-11-17
    code): its pushes on 2026-12-15, 12-19 and 12-20 rolled production back
    to November code (Dec 6 listing photos 404, Dec 11 security headers gone)
    until main was pushed again on 2026-12-20. Until the owner turns off
    non-production branch builds (Worker `zur` → Settings → Build → Branch
    control) or sets their deploy command to `npx wrangler versions upload`,
    push **only to `main`** and never to another branch. Do not use the old
    "temporary branch + Actions" pattern. Live checks: edit
    `scripts/live-check.mjs` (page list) and push to `main`; the
    `live-check` workflow waits for the deploy, checks mobile + desktop with
    Playwright and reports as annotations (read them with
    `gh api repos/medboune/zur/check-runs/<id>/annotations`). Also usable:
    WebFetch with neutral prompts (no example answers), or Claude in Chrome.
- Listings can be added straight into D1 (`Equipment` table): insert with
  `isPublished = 0`, check the page and photo, then publish. References must
  pass `checkReference()` in `src/lib/reference.ts`.
- `lastVerifiedAt` means "Zuronix confirmed this stock in writing". Leave it
  NULL otherwise: the page then hides quantity and the availability date and
  emits Product JSON-LD without an Offer. An Offer (price + InStock) is
  emitted only with a confirmed price AND `lastVerifiedAt`.
- `description` splits into paragraphs on blank lines (`\n\n`).
- RFQ mode (2026-12-26): `conditionKey = "RFQ"` marks parts quoted to order.
  The template then shows no condition grade (card: no badge; page:
  "Confirm on request"), neutral condition/testing notes instead of the
  defaults, no "Manufacturer specifications" note, and never features the
  listing on the homepage. `manufacturer` may be `""` for compatible or
  unbranded parts (name = model; JSON-LD omits brand). Use
  `location = "Sourced on request"`. Helpers: `src/lib/listing.ts`.
- `gh`: the GraphQL API is blocked here; use `gh api repos/medboune/zur/...` (REST).

## 7. Current infrastructure state (verify before acting — it may have changed)

**Cloudflare**
- Worker `zur` = production for `zuronix.com` and `www.zuronix.com`.
- Legacy Worker `zuronix` (old "Digital Solutions" site) is retired: routes
  removed, workers.dev and previews disabled. Not deleted yet — owner decision.
- A stray route `ww.zuronix.com/*` → `zur` exists (typo, harmless). Remove
  only with the owner's OK.
- Zone security (set 2026-12-11, Free plan): SSL mode **Full (strict)**
  (safe: no real origin, everything is the Worker), minimum TLS 1.2,
  TLS 1.3 + ECH on, 0-RTT off, Always Use HTTPS **on** (the middleware
  redirect is a second layer), HSTS 1 year + includeSubDomains, **no
  preload** (preload is a one-way door — owner decision), Cloudflare
  Managed Free WAF ruleset deployed, Certificate Transparency alerts on,
  security.txt served by Cloudflare (contact info@, expires 2027-12-11 —
  renew it). Bot Fight Mode and AI-crawler blocking are **off** on purpose
  (they break the GitHub Actions live checks and hide the site from AI
  search); owner decision.
- App headers (`src/middleware.ts`): CSP limited to non-breaking
  directives (frame-ancestors, base-uri, form-action, object-src,
  upgrade-insecure-requests), HSTS matching the zone, X-Robots-Tag noindex
  on /admin and /api. Server Action allowedOrigins = our own hosts only.
- Daily backup workflow `.github/workflows/backup.yml` (D1 export → R2
  `zuronix-backups`). Bucket created 2026-12-09. Repository secrets
  `CF_API_TOKEN` / `CF_ACCOUNT_ID` were **not set** as of 2026-12-09, so the
  D1 job skips with a warning (no failure email) and no D1 backup is being
  made — the owner must add them. D1 Time Travel is the only restore path
  until then.

**Domain and email**
- `zuronix.com` is registered at **Cloudflare Registrar** (transferred from
  Namecheap on 2026-12-11, at cost) in the same account as the zone and the
  Worker. Expires **2027-12-13**; auto-renew ON (first attempt ~30 days
  before expiry). Registrar transfers out are blocked until about 2027-02-10
  (ICANN 60-day lock). Cloudflare Registrar requires Cloudflare nameservers,
  so DNS must stay on Cloudflare. The Namecheap account no longer holds it.
- The registrant contact email must be verified (ICANN) or Cloudflare
  suspends the domain — check the Registrations page if it shows
  "Email Verification Required". Registrar lock on, WHOIS redaction on.
  DNSSEC enabled from the registrar page on 2026-12-11; verified fully
  validated on 2026-12-19 (DS alg 13 at .com, `delv` "fully validated").
- Mailbox: Zoho Mail (US) for `info@zuronix.com`. SPF
  `include:zohomail.com ~all`; DKIM selector `zuronix` (2048-bit); DMARC
  `p=quarantine` with Cloudflare DMARC reporting (no report received yet as
  of 2026-12-11). Deliverability tested 10/10.
- Proposed, awaiting the owner's explicit OK (an automated attempt was
  refused): SPF `-all`, DMARC `p=reject`, CAA records for Cloudflare's CAs
  (letsencrypt.org, pki.goog, ssl.com; issue + issuewild) + iodef.
- Pending DNS cleanup, owner approval needed: stale SRV `_autodiscover._tcp`
  (the `zmail` DKIM record is already gone).
- Zoho: sender display name "Zuronix"; default signature "Zuronix Sales"
  loads its logo from `https://zuronix.com/email/zuronix-mark.png`.
- Site notification email (Resend) still uses the sender
  `onboarding@resend.dev`; zuronix.com is not verified in Resend; customer
  auto-acknowledgement is off. **Notifications do not arrive:** an internal
  TEST request on 2026-12-19 was saved in D1 (`Lead`) but no email reached
  Zoho (all folders checked). Until fixed, check `/admin` for site requests.
  Changing email/DNS needs the owner's OK. Nearly all buyer inquiries arrive
  by direct email to info@.
- Gmail blue checkmark (BIMI + VMC) needs a registered trademark; a CMC needs
  the logo in public use for 12 months. Not feasible yet — do not fake it.

**Search**
- Google Search Console: URL-prefix property `https://zuronix.com/`,
  verified by the HTML file in `public/`. Sitemap submitted 2026-11-15
  (40 URLs, success). Homepage re-indexing requested to replace the old
  "Zuronix | Digital Solutions" result. `/equipment` was "Discovered –
  currently not indexed".
- IndexNow key file is live; all sitemap URLs were pinged once.
- Bing Webmaster Tools not set up yet (can import from Search Console).

## 8. Rules

- **Ask the owner first** before: deleting Workers, routes, DNS records,
  buckets, databases or data; changing zone/account settings; anything that
  costs money; making the repo private/public; sending email to anyone other
  than the owner.
- **Content honesty** (the site must survive scrutiny by professional
  buyers): no claims of OEM partnership or authorized-reseller status, no
  OEM logos without written permission (plain-text brand names are fine), no
  invented statistics, testimonials, certifications, warehouses or stock.
  Condition claims must say who tested what; representative photos must be
  labelled as such. Keep `SHOW_SAMPLE_LISTINGS` off in production.
- **Direct seller voice** (owner, 2026-12-19): Zuronix is presented as the
  seller ("Buy directly from Zuronix", button "Get Pricing & Lead Time",
  info@zuronix.com visible on mobile). Public text never mentions suppliers,
  dealers or sourcing channels, and never shows unconfirmed stock, quantity
  or price. Verification notes stay in the owner's private records.
- Never put secrets or private data in the repo, logs, commit messages or
  URLs. Dates in D1 are stored as ISO text.
- Verify every change on the live site before saying it is done.

### 8.1 Listing procedure (owner's standing instructions, 2026-12-12)

Follow this for every task that adds or edits a product listing:

1. **Check first.** Search the live site and the `Equipment` table (slug,
   part number, model) so the product is not duplicated and no existing
   page contradicts the new information.
2. **Research from reliable sources**, manufacturer first, then well-known
   suppliers/distributors. Keep each source URL and the date you reviewed
   it (the owner gets them in the report; source names do not go into the
   public page if they are suppliers).
3. **Verify** part number, configuration, condition, quantity, price,
   location and last availability check, and classify every availability
   claim as exactly one of:
   - **Supplier-confirmed** — a supplier confirmed stock in writing, with a
     recent date;
   - **Publicly listed** — seen in a public listing, needs confirmation;
   - **Unknown / unconfirmed.**
4. **Never invent** a price, quantity, stock, photo, serial number, test
   status, warranty or lead time. Never present an item as available or as
   Zuronix inventory without proper evidence.
5. **Complete page:** name, part number, specs, condition, quantity,
   location, verification date, price or "Request a quote", and whatever
   warranty/shipping facts are actually known. Say plainly what is
   unconfirmed instead of guessing.
6. **Photos:** real photos of the product or photos that genuinely match
   it (same model/family), with licence and credit; representative photos
   labelled as such. Manufacturer and supplier photos are copyrighted —
   use them only with permission.
7. **Findability:** improve titles, meta descriptions, navigation and
   on-site search so visitors and AI agents can find the product and its
   specs — accurate, professional wording only.
8. **Review after publishing** on mobile and desktop widths: links,
   images, price, condition, quantity, no contradictions.
9. **Report:** before editing, send the owner a short summary of what will
   change and what each change rests on; then make the change, then report
   the page URL, the changes, the sources (with review dates) and what
   remains unconfirmed.

## 9. Backlog (owner-approved ideas, not started unless noted)

1. ~~Domain renewal~~ Done 2026-12-11: transferred to Cloudflare Registrar (expires 2027-12-13). Remaining: registrant email verified; email DNS hardening (see §7). DNSSEC verified active 2026-12-19.
2. Bing Webmaster Tools + recheck Google indexing of `/equipment` and the
   homepage title.
3. Confirm the daily D1 → R2 backup actually runs; activate it if not.
4. Verify zuronix.com in Resend, switch `NOTIFY_EMAIL_FROM` to a
   zuronix.com sender, then consider enabling the customer auto-ack.
5. Quote / pro-forma invoice generator inside `/admin`.
6. Stand up the staging environment described in `STAGING-BACKUP-ar.md`.
7. DNS and Worker cleanup listed in §7 (with approval).
