# Trainerbook setup

Use Node 22.18+ and pnpm. Start in a staging project. Keep credentials in local environment files or your host's secret manager. Never paste them into chat or commit them.

## 1. Prepare Supabase

1. In Supabase, create a project in the desired region. Save the database password separately. Enable the Data API for public and leave trainerbook_private outside the exposed schemas.
2. In Connect copy the project HTTPS URL. In Settings → API Keys create a server secret key (sb_secret_…). This key is privileged across the project. Use it only in the server runtime. See [Supabase API keys](https://supabase.com/docs/guides/api/api-keys).
3. Open SQL Editor as the project administrator. Run the entire [001_trainerbook.sql](../supabase/migrations/001_trainerbook.sql) once. This single transaction creates the schema, permissions, trigger, signing function and owner. A name collision stops the transaction. Inspect the existing objects before proceeding. Never drop them to retry. On a fresh table the identity assigns 1 to the owner and then advances automatically. Do not reset it after deletes.
4. Verify the owner, identity, checks, RLS and access controls.

```sql
select * from public.trainerbook_entries where id=1;
select is_identity,identity_generation from information_schema.columns
where table_schema='public' and table_name='trainerbook_entries' and column_name='id';
select pg_get_constraintdef(oid) from pg_constraint
where conrelid='public.trainerbook_entries'::regclass;
select relname,relrowsecurity from pg_class where oid in
('public.trainerbook_entries'::regclass,'trainerbook_private.signings'::regclass);
select r,has_table_privilege(r,'public.trainerbook_entries','select,insert,update,delete'),
has_function_privilege(r,'public.sign_trainerbook(text,uuid,text,text,integer,text,text,integer,integer)','execute')
from unnest(array['anon','authenticated','service_role']) r;
```

Expect Mayuresh with Red and Lucario, ALWAYS identity, RLS true for both tables and both privilege results false for visitor roles and true for service_role. The signing function runs with the caller's rights. Only trusted administrators should use the dashboard.

## 2. Configure locally

Run `pnpm install --frozen-lockfile`. If .env.local already exists, append only missing settings. Otherwise copy .env.example with `Copy-Item .env.example .env.local` in PowerShell or `cp .env.example .env.local` on Linux.

Generate a private random value locally in either shell with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

| Variable | Development | Production |
| --- | --- | --- |
| SUPABASE_URL | Staging URL | Production project URL |
| SUPABASE_SECRET_KEY | Staging secret | Production secret |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY | Public test site key | Public widget site key at build time |
| TURNSTILE_SECRET_KEY | Matching test secret | Private widget secret |
| TURNSTILE_HOSTNAME | localhost for real keys | mayulabs.dev |
| TRAINERBOOK_RATE_LIMIT_SECRET | Generated value | Separate stable random value shared by replicas |
| TRAINERBOOK_IP_SOURCE | local | nginx |
| TRAINERBOOK_MINUTES | 5 | 5 (1–1440) |
| TRAINERBOOK_DAILY | 5 | 5 (1–1000) |
| TRAINERBOOK_MOCK | false | false |

Use the always-pass pair from [Cloudflare testing](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) only with `pnpm dev`. Test keys simulate verification and return example.com without an action. Test hostname and action checks separately with a real localhost widget. Use a failing pair to confirm retry behavior. The action is trainerbook. Restart after changes. Local mode uses the loopback address for one developer. Never expose this dev server publicly.

To try the UI without services set TRAINERBOOK_MOCK=true under development. This displays the last preview until reload without writing or uploading old previews. With mock off and no database the book is unavailable. Missing signing settings disable signing.

## 3. Prepare production

In Cloudflare Turnstile create a Managed widget for mayulabs.dev. Redirect www to the canonical host. Set both keys and the exact hostname, then rebuild. Only the site key is public. Allow https://challenges.cloudflare.com in script-src and frame-src if using CSP.

Bind Next.js to loopback or a private network accessible only by Nginx. Inside the proxied location overwrite the incoming header.

```nginx
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_pass http://127.0.0.1:3000;
```

Behind Cloudflare, restrict origin traffic to [Cloudflare IP ranges](https://www.cloudflare.com/ips/), keep IPv4 and IPv6 ranges current, configure one set_real_ip_from directive per trusted range and use `real_ip_header CF-Connecting-IP;` with Nginx realip before forwarding. Verify two different networks produce distinct client addresses and that a spoofed header is overwritten. Enable nginx mode only after this check. A missing or invalid IP blocks signing. Never trust an arbitrary forwarding chain. Apply an ingress request limit for repeated invalid challenges if needed. Keep Next's default Server Action body cap and the smaller schema field limits.

## 4. Verify and maintain

Run `node --test tests/*.mjs` (PowerShell can use `node --test tests/calendar.mjs tests/trainerbook.mjs`), `pnpm typecheck`, `pnpm lint` and `pnpm build`. Run tests/trainerbook.sql only in a freshly migrated disposable database. Its rollback still advances sequences.

Visit /trainerbook, sign with a blank name, confirm the card below 0001, then refresh and check another browser. Retry within five minutes and confirm rejection. Test page two after twelve visible cards, including navigation history. Check a hidden card disappears after refresh. Verify the live hostname and widget on the deployed domain.

In Dashboard → Table Editor → trainerbook_entries toggle is_hidden or edit the owner's message. Reload the book. Open tabs do not poll. Equivalent SQL follows. Replace 42 with a reviewed visitor ID.

```sql
select * from public.trainerbook_entries order by created_at desc,id desc limit 25;
update public.trainerbook_entries set is_hidden=true where id=42 and not is_owner;
update public.trainerbook_entries set is_hidden=false where id=42 and not is_owner;
select * from public.trainerbook_entries where is_hidden order by created_at desc;
update public.trainerbook_entries set message='Welcome to MayuLabs!' where id=1 and is_owner;
```

### Permanent deletion

Only after confirming the hidden spam record. This cannot be undone from the book.

```sql
delete from public.trainerbook_entries where id=42 and is_hidden and not is_owner;
```

### Retention

Only a keyed IP digest, request UUID and signing time are stored for abuse prevention. Shared networks share limits. Rotating the secret resets IP matching. The rolling window is 24 hours. Expired rows are removed on the next signing transaction and may remain during idle periods. For bounded retention schedule the following hourly in Supabase Cron as a trusted role (up to about 25 hours under normal operation). Review proxy log retention separately.

```sql
delete from trainerbook_private.signings where signed_at<=now()-interval '24 hours';
```
