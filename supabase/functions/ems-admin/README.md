# EMS privileged Edge Function

Deploy with `supabase functions deploy ems-admin`. Configure secrets:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side secret only; never prefix with `VITE_`)
- `PHONE_ENCRYPTION_KEY` (base64-encoded 32 random bytes)
- `APP_ORIGIN` (optional exact frontend origin)
- `INVITE_REDIRECT_URL` (optional deployed `/set-password` invite completion URL)

Generate a key with `openssl rand -base64 32`. Keep it backed up securely; losing it makes existing phone ciphertext unrecoverable. Rotating it requires a planned decrypt/re-encrypt migration.
