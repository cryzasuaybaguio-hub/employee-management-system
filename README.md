# Employee Management System

**North Eastern Mindanao State University – Tagbina Campus**  
BSCS-3A · CS-313 · Information Assurance and Security  
**Instructor** — Rodolfo Maltos

## Group members

| Cryza Suaybaguio Saga | Group Leader |
| Miko Villagracia
| Diether Aquino 
| Christian Jhon Golo
| Jerome Amoguez 

## Project overview

The Employee Management system lets staff manage employee records and lets administrators manage accounts. The frontend uses React, TypeScript, Vite, Chakra UI v3 and React Router. Supabase provides authentication, PostgreSQL, the REST API and the `ems-admin` Edge Function.

| Route | Regular user | Administrator |
|---|---|---|
| `/login` | Sign in | Sign in |
| `/dashboard` | Employee count, role and names | Also see account count and employee email |
| `/employees` | List names, add employees, edit names and delete records | View all fields and edit contact details |
| `/users` | Access denied | List accounts and invite users |
| `/set-password` | Complete invitation with a valid session | Complete invitation with a valid session |

Regular users enter contact details when creating a record. The function omits stored email and phone values from their responses and preserves existing contacts on their edits.

[Qualitative risk assessment](#qualitative-risk-assessment-plan) · [Setup and deployment](#setup-and-deployment)

## Qualitative Risk Assessment Plan

### 1. Context and purpose

We assessed the EMS to decide which weaknesses to address first and how to verify each fix. A single permission error can expose the directory even when the screen looks correct. Loss of the phone key can also make valid records unreadable. Our assessment covers confidentiality, integrity and availability from sign-in through database storage and recovery.

**Assessment basis.** We rate inherent risk over one year of intended use, assuming the named weakness exists before its treatment. We use the starter policies as the baseline for database risks. The project uses sample records for testing. Impact reflects what could happen with real employee data. The scores are team judgments, not measured incident rates. No financial loss calculation is used.

### 2. Asset inventory

| Asset | Data or function to protect | Risk IDs |
|---|---|---|
| `ems-employees` | `id`, `f_name`, `m_name`, `l_name`, `ext_name`, `created_at`. Preserve identity, record accuracy and availability. | R01, R05, R09, R12 |
| Employee contact fields | `email` and `phone`. The assignment treats these as sensitive contact fields (SPI). Restrict disclosure and preserve usability. | R01, R03, R04, R06, R09 |
| `ems-users` | `id`, `full_name`, `email`, `is_admin`, `created_at`. Keep each profile linked to the correct Auth identity. | R02, R07, R10, R14 |
| Supabase Auth and browser session | Credentials, access and refresh tokens, login, logout, protected routes, invitations and password setup. | R07, R10, R14 |
| Supabase REST API and Edge Function | Row-level security (RLS), grants, request validation, role checks and response fields. | R01–R05, R09, R11, R12 |
| GitHub, Render and Edge Function secrets | Source, frontend configuration, service-role credential and phone encryption key. | R06, R08, R12 |
| Directory interface | Search results, pagination and visible record counts. | R13 |

No custom employee columns were added. Counts, initials and role badges are derived for display.

### 3. Scoring method and 5×5 matrix

We follow *CS 313 – Risk Management and Compliance*, section 4.1, page 3. **Risk score = Likelihood (L) × Impact (I)**. We use the following descriptions to apply the module’s scale to this system.

| Level | Likelihood in the EMS | Impact on the EMS |
|---|---|---|
| 1 | Rare — exceptional circumstances | Negligible — brief display inconvenience |
| 2 | Unlikely — requires an unusual mistake or combination of events | Minor — isolated error with easy recovery |
| 3 | Possible — plausible during routine use or configuration | Moderate — multiple corrections or temporary interruption |
| 4 | Likely — repeated opportunity under the starter settings | Major — sensitive contact disclosure or substantial record loss |
| 5 | Almost certain — expected in nearly every relevant operation | Catastrophic — system-wide compromise or loss of administrative control |

| Likelihood ↓ / Impact → | 1 Negligible | 2 Minor | 3 Moderate | 4 Major | 5 Catastrophic |
|---|---|---|---|---|---|
| 1 Rare | 1 Low | 2 Low | 3 Low | 4 Low | 5 Medium |
| 2 Unlikely | 2 Low | 4 Low | 6 Medium | 8 Medium | 10 High |
| 3 Possible | 3 Low | 6 Medium | 9 Medium | 12 High | 15 High |
| 4 Likely | 4 Low | 8 Medium | 12 High | 16 Critical | 20 Critical |
| 5 Almost certain | 5 Medium | 10 High | 15 High | 20 Critical | 25 Critical |

| Score | Rating | Action threshold |
|---|---|---|
| 1–4 | Low | Monitor or accept with a documented reason. |
| 5–9 | Medium | Remediate within 90 days of identification. |
| 10–15 | High | Remediate within 30 days of identification. |
| 16–25 | Critical | Immediate executive escalation. For this project, notify the group leader and instructor immediately and contain the exposure before release. |

### 4. Risk register and prioritization

Each reason explains both the opportunity for the event and the harm if it occurs. The action column names the control to apply or verify.

| ID and asset · threat and vulnerability | L | I | L × I | Rating and action | Justification for L and I |
|---|---:|---:|---:|---|---|
| R01 · Employee REST API — public read and write policies expose the directory to copying or deletion | 4 | 5 | 20 | **Critical** — Escalate immediately. Remove broad policies and revoke direct client access. | The starter grants access without a staff account, creating repeated opportunities. One policy error affects every record and can allow both disclosure and destruction. |
| R02 · User profiles — unrestricted updates allow unauthorized changes to is_admin | 4 | 5 | 20 | **Critical** — Escalate immediately. Restrict profile reads to the owner and route writes through trusted server code. | The starter permits direct role updates. An altered role can grant access to all contacts and the ability to invite more administrators. |
| R03 · Employee email — a response includes private fields hidden by the interface | 3 | 4 | 12 | **High** — Within 30 days. Filter responses on the server for every employee action. | A developer can omit filtering on one endpoint. A regular account could then receive private addresses for the entire directory. |
| R04 · Employee phone — plaintext seeds or an unencrypted update expose numbers in an export | 3 | 4 | 12 | **High** — Within 30 days. Encrypt before insert and update, then convert legacy rows. | The supplied seed uses readable numbers and exports are plausible. A copied export could disclose sensitive contacts without an EMS login. |
| R05 · Employee records — authorized staff accidentally delete records without a recovery path | 3 | 4 | 12 | **High** — Within 30 days. Confirm deletion, review staff permissions and test restoration. | Every staff account can delete. Repeated mistakes or misuse can remove many records and require reconstruction. |
| R06 · Phone key — replacement without retaining the original makes stored phones unreadable | 3 | 4 | 12 | **High** — Within 30 days. Back up the key separately and verify recovery before rotation. | During setup, changing the key was followed by a decryption error. Losing the only usable key can affect every encrypted phone, while names remain intact. |
| R07 · Login — a reused password exposes an administrator account | 3 | 4 | 12 | **High** — Within 30 days. Review password controls and require MFA for administrators before real use. | Password reuse is plausible with multiple accounts. A compromised administrator can read sensitive contacts and issue invitations. |
| R08 · Repository or build — a privileged credential is included in a commit or public bundle | 2 | 5 | 10 | **High** — Within 30 days. Review staged files and build output, isolate secrets and rotate exposed credentials. | A configuration mix-up is less frequent than data entry. A leaked service credential can compromise both tables outside normal user permissions. |
| R09 · Employee forms — incomplete server checks allow malformed names, email or phone | 3 | 3 | 9 | **Medium** — Within 90 days. Validate on both sides and test create and edit independently. | Typos occur in normal work and a browser check can be skipped. Incorrect data can disrupt contact and require several corrections. |
| R10 · Invitations — an administrator sends a privileged invitation to the wrong valid email | 2 | 4 | 8 | **Medium** — Within 90 days. Confirm recipient and role, restrict callback URLs and reconcile pending profiles. | A mistyped address must reach another mailbox and the recipient must accept. A privileged invitation can expose the directory. |
| R11 · REST and Edge requests — repeated calls exhaust capacity without sufficient limits | 3 | 3 | 9 | **Medium** — Within 90 days. Monitor request volume and add throttling where needed. | Repeated retries or bursts are plausible on a public endpoint. Slow or failed requests can interrupt work for multiple users. |
| R12 · Deployment — missing database grants or a hosting interruption prevents directory access | 2 | 3 | 6 | **Medium** — Within 90 days. Check backend grants after deployment and keep a tested rollback procedure. | Changes to deployment settings are occasional. A failed profile query can block the employee list for everyone without destroying data. |
| R13 · Directory view — pagination retains an invalid page after deletion | 2 | 1 | 2 | **Low** — Monitor. Monitor and verify page adjustment. | This requires removing the last row on a later page. Selecting a valid page restores the view with no data loss. |
| R14 · Session — an unattended shared browser retains a signed-in administrator session | 3 | 4 | 12 | **High** — Within 30 days. Require logout on shared devices and review session timeouts. | A class demonstration can involve several people using one computer. The next user could view private employee contacts under the previous account. |

### 5. Justification and defense

**Why use this approach?** We have a small test dataset and limited incident history. The matrix lets us compare disclosure, data loss and downtime using the same criteria. The products guide priorities. A score of 20 does not mean exactly twice the harm of a score of 10.

**Why address R01 and R02 first?** Public policies already create an access path in the starter, which supports L=4. Exploitation still requires someone to use that access, so we did not assume certainty. Both risks can undermine the entire system, which supports I=5. Protecting only the phone column would still leave unauthorized writes and role changes possible.

**Why do R04 and R06 both score 12?** A readable export compromises confidentiality. A missing key compromises availability. Both can affect all phone numbers while leaving other fields usable. We therefore assigned major impact to each. Encryption and key recovery must be tested together.

**Why can similar events have different priorities?** R08 and R12 both involve uncommon configuration mistakes. R08 scores 10 because a privileged secret can compromise the entire database. R12 scores 6 because restoring a grant or service can restore access. Among equal scores, we first address active exposure, then irreversible loss, then recoverable disruption.

### 6. Control verification and follow-up

The checks below are acceptance criteria. Keep dated, redacted evidence with the group’s project records.

| Owner | Risks | Evidence needed to close or review the risk |
|---|---|---|
| Database maintainer | R01, R02, R12 | Verify anonymous and regular clients cannot directly read or write employees or change roles. Confirm the function can read the signed-in profile and load the directory. |
| Application tester | R03, R07, R10, R14 | Compare admin and regular responses using sample data. Check that regular users receive no stored email or phone, cannot open Users or invite accounts, and lose protected access after logout. Test an invitation using a controlled mailbox. |
| Backend maintainer | R04, R06 | Add a sample phone, update it to a different number and reload. Verify the database stores ciphertext after both writes and the administrator sees the correct latest number. Test key recovery on a separate copy. |
| Project maintainer | R05, R08 | Demonstrate cancellation and recovery of a test deletion. Check the tracked files and public bundle for privileged secrets without recording their values. |
| Frontend tester | R09, R13 | Try a blank surname, malformed email and short phone separately in Add and Update. Confirm no invalid save. Verify the page after removing the last test row. |
| Deployment maintainer | R11 | Review request logs for bursts and document configured limits, alerts and the response procedure. |

**Remaining exposure.** The current design permits regular users to delete employees. Confirmation reduces accidental clicks, but intentional deletion remains possible. Review whether this permission is needed before real use. MFA enforcement, request throttling and successful backup restoration remain verification items. A `v1.` prefix alone does not prove that decryption works.

**Review process.** The group leader records the owner, discovery date, due date, evidence and remaining likelihood and impact for each finding. Reassess after permission changes, key rotation, incidents and before deployment. Escalate unresolved Critical risks immediately. Keep the original scores for comparison.

## Setup and deployment

### 1. Install and run locally

```bash
npm install
cp .env.example .env  # Or copy your existing .env here before starting
```

Set the two public frontend values in `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Start the local site with `npm run dev` after setting the variables.

Use the project's publishable/anon key only. Never put the Supabase service-role key or phone encryption key in a `VITE_` variable.

### 2. Configure Supabase database

In Supabase Dashboard → SQL Editor, run `supabase/migrations/202612150001_ems_security.sql`.

**Important existing-data note:** Back up your database first. The migration enables RLS and removes the starter's insecure public policies. Existing users must be linked to real `auth.users` IDs. For existing plaintext records follow section 4 after deploying the updated function. Do not reapply public policies or repeat the seed SQL. Do not use the app with production data until this migration is complete.

#### Create the first administrator

1. In Supabase Dashboard → Authentication → Users, create/invite the first administrator account.
2. Copy that Auth user's UUID.
3. In SQL Editor, run this statement with the actual values:

```sql
insert into public."ems-users" (id, full_name, email, is_admin)
values ('AUTH_USER_UUID', 'System Administrator', 'admin@example.com', true)
on conflict (id) do update
set full_name = excluded.full_name, email = excluded.email, is_admin = true;
```

Do not use a made-up UUID. This bootstrap step is required because the first admin cannot invite themselves through the admin-only page.

The `ems-users.id` must match the corresponding Supabase Auth user ID. New users invited from the Users page are linked automatically.

### 3. Deploy the privileged Edge Function

The browser must never receive the service-role key or encryption key. All employee CRUD, phone encryption/decryption, user listing, and Auth invitations run through `supabase/functions/ems-admin/index.ts`.

Install the Supabase CLI and link your project:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
```

**Reuse your original PHONE_ENCRYPTION_KEY if already configured.** Only for a new installation, generate a key locally with Node.js:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))" 
```

For an existing installation, skip secrets that are already set correctly. Hosted Supabase provides the SUPABASE_* secrets automatically. In Edge Function secrets set PHONE_ENCRYPTION_KEY once, APP_ORIGIN to the exact frontend origin (for example http://localhost:5173 with no trailing slash), and INVITE_REDIRECT_URL to that origin followed by /set-password. Switch both URLs when deploying to Render. Use npx supabase if the CLI is installed through npm.

Deploy:

```bash
npx supabase functions deploy ems-admin
```

The function validates the caller's Supabase Auth JWT and checks `ems-users.is_admin` for privileged actions. The service-role key is used only inside the function. Keep the phone key backed up in a secure secret manager: losing it makes existing phone ciphertext unrecoverable. Key rotation requires decrypting and re-encrypting all phone values in a controlled migration.

Invitation recipients land on `/set-password` to set their password. The app consumes the Supabase invitation session and updates the password before sending the user to the dashboard. Configure Supabase Authentication → URL Configuration:
- Site URL: your deployed Render URL (and local URL during development if appropriate).
- Redirect URLs: include the deployed `/set-password` URL and your local development callback URL as needed.
- Configure SMTP/email delivery for reliable invitation emails. Test invitation and password setup using a separate test account.

### 4. Phone encryption and employee privacy

Back up the database and original key first. Sign in as the administrator and open Employees. If prompted, click **Encrypt existing phones**. Repeat for additional batches. Conversion skips v1 ciphertext and checks that the target still holds a legacy value before writing. Pause other edits during conversion. If interrupted, retry. Check in SQL Editor that this returns zero before launch. Never replace an existing key to fix a decryption error.

```sql
select count(*) as remaining from public."ems-employees" where phone not like 'v1.%';
```

The function handles verification internally with Auth getUser on every data request. Deploy the supplied config together with the handler. If an invitation succeeds but profile creation fails, inspect Auth and reconcile the missing profile by UUID before retrying.

- Each phone value is encrypted using AES-256-GCM with a fresh random 96-bit IV.
- Encryption happens in the Edge Function before both employee INSERT and admin UPDATE database writes.
- Only admins receive decrypted phone and email fields from `employee_list`.
- Non-admin list responses omit those fields entirely; the frontend also omits those columns.
- Non-admin updates leave email/phone unchanged. Non-admin creation still requires valid contact information, but the returned record omits those fields.

### 5. GitHub

Create an empty GitHub repository, then from this project directory:

```bash
git init
git add .
git status
git commit -m "Implement Supabase Auth and EMS security"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Check `git status` before committing. `.env`, local secrets, `node_modules`, and build output are ignored. `.env.example` contains variable names and placeholders only.

### 6. Deploy to Render (Static Site)

1. Push the project to GitHub.
2. In Render, select **New + → Static Site** and connect the repository.
3. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Add these environment variables in Render:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy the site.
6. In Render → your Static Site → **Redirects/Rewrites**, add:
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** `Rewrite`
7. Set `APP_ORIGIN` and `INVITE_REDIRECT_URL` Edge Function secrets to the final Render URL, then redeploy the function if secrets changed.

### 7. Verify before submission

- [ ] Login with a real Supabase Auth account.
- [ ] Logged-out access to `/dashboard`, `/employees`, and `/users` redirects to `/login`.
- [ ] Logout clears the session and returns to `/login`.
- [ ] Non-admin cannot open `/users` directly and does not receive employee email/phone fields from the function.
- [ ] Admin can open `/users` and invite a real email address; invitation appears in Supabase Auth → Users and `ems-users`.
- [ ] Employee phone is ciphertext in the database after create and update; admin sees the decrypted phone in the app.
- [ ] Invalid/missing employee fields are rejected by both browser and server.
- [ ] Test with separate admin and non-admin accounts; do not rely only on the admin session.
