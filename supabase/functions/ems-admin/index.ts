import { validEmail, validPhone, nameProblem } from '../_shared/validation.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('APP_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' }
  })

const required = (v: unknown) =>
  typeof v === 'string' && v.trim().length > 0

let cryptoKey: CryptoKey | undefined

async function getCryptoKey() {
  if (cryptoKey) return cryptoKey

  const raw = Deno.env.get('PHONE_ENCRYPTION_KEY')

  if (!raw)
    throw new Error('PHONE_ENCRYPTION_KEY is not configured')

  const bytes = Uint8Array.from(atob(raw), c => c.charCodeAt(0))

  if (bytes.length !== 32)
    throw new Error('PHONE_ENCRYPTION_KEY must be a base64-encoded 32-byte key')

  cryptoKey = await crypto.subtle.importKey(
    'raw',
    bytes,
    'AES-GCM',
    false,
    ['encrypt', 'decrypt']
  )

  return cryptoKey
}

async function encryptPhone(phone: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12))

  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await getCryptoKey(),
    new TextEncoder().encode(phone)
  )

  return `v1.${btoa(String.fromCharCode(...iv))}.${btoa(
    String.fromCharCode(...new Uint8Array(encrypted))
  )}`
}

async function decryptPhone(value: string) {
  const parts = value.split('.')

  if (parts.length !== 3 || parts[0] !== 'v1')
    throw new Error('Unsupported phone ciphertext')

  const iv = Uint8Array.from(atob(parts[1]), c => c.charCodeAt(0))
  const data = Uint8Array.from(atob(parts[2]), c => c.charCodeAt(0))

  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    await getCryptoKey(),
    data
  )

  return new TextDecoder().decode(plain)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS')
    return new Response('ok', { headers: cors })

  if (req.method !== 'POST')
    return json({ error: 'Method not allowed' }, 405)

  try {
    const url = Deno.env.get('SUPABASE_URL')!
    const anon = Deno.env.get('SUPABASE_ANON_KEY')!
    const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const auth = req.headers.get('Authorization')

    if (!auth?.startsWith('Bearer '))
      return json({ error: 'Unauthorized' }, 401)

    const token = auth.slice(7)

    const userClient = createClient(url, anon, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    })

    const {
      data: { user },
      error: userError
    } = await userClient.auth.getUser(token)

    if (userError || !user)
      return json({ error: 'Invalid session' }, 401)

    const admin = createClient(url, service, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    })

    // UPDATED: User profile retrieval and error logging
    const { data: profile, error: profileError } = await admin
      .from('ems-users')
      .select('id,is_admin')
      .eq('id', user.id)
      .maybeSingle()

    if (profileError) {
      console.error('Profile query error:', profileError)

      return json({
        error: 'Profile query failed'
      }, 500)
    }

    if (!profile) {
      console.error('Missing profile for user:', user.id)

      return json({
        error: 'User profile not found'
      }, 403)
    }

    // END OF UPDATE

    const body = await req.json()
    const action = body.action

    if (action === 'user_list') {
      if (!profile.is_admin)
        return json({ error: 'Admin access required' }, 403)

      const { data, error } = await admin
        .from('ems-users')
        .select('id,full_name,email,is_admin')
        .order('full_name')

      if (error) throw error

      return json(data)
    }

    if (action === 'user_invite') {
      if (!profile.is_admin)
        return json({ error: 'Admin access required' }, 403)

      const v = body.values ?? {}

      if (!required(v.full_name) || !validEmail(v.email))
        return json({
          error: 'Full name and valid email are required'
        }, 400)

      const redirectTo = Deno.env.get('INVITE_REDIRECT_URL')

      const { data, error } =
        await admin.auth.admin.inviteUserByEmail(
          v.email.trim().toLowerCase(),
          {
            data: {
              full_name: v.full_name.trim()
            },
            ...(redirectTo ? { redirectTo } : {})
          }
        )

      if (error) throw error

      const { data: created, error: insertError } = await admin
        .from('ems-users')
        .insert({
          id: data.user.id,
          full_name: v.full_name.trim(),
          email: v.email.trim().toLowerCase(),
          is_admin: v.is_admin === true
        })
        .select('id,full_name,email,is_admin')
        .single()

      if (insertError) {
        // Never delete a pre-existing Auth identity on a profile conflict.
        throw insertError
      }

      return json(created, 201)
    }

    if (
      typeof action === 'string' &&
      action.startsWith('employee_')
    ) {
      const isAdmin = !!profile.is_admin

      if (action === 'employee_create' || action === 'employee_update') {
        const problem = nameProblem(body.values ?? {})
        if (problem) return json({ error: problem }, 400)
      }

      if (action === 'employee_encrypt_legacy') {
        if (!isAdmin) return json({ error: 'Admin access required' }, 403)
        const table = () => admin.from('ems-employees')
        const { data, error } = await table().select('id,phone')
          .not('phone', 'like', 'v1.%').limit(100)
        if (error) throw error
        for (const row of data ?? []) {
          if (!validPhone(row.phone)) return json({ error: 'Review invalid phone on record ' + row.id }, 400)
          const { error: writeError } = await table()
            .update({ phone: await encryptPhone(row.phone.trim()) })
            .eq('id', row.id).not('phone', 'like', 'v1.%')
          if (writeError) throw writeError
        }
        return json({ success: true })
      }

      // LIST EMPLOYEES
      if (action === 'employee_list') {
        const { data, error } = await admin
          .from('ems-employees')
          .select('*')
          .order('f_name')

        if (error) throw error

        if (isAdmin && data?.some(row => !row.phone.startsWith('v1.')))
          return json({ error: 'Plaintext phones detected. Back up the database and key before converting up to 100 records per batch.' }, 409)

        const rows = await Promise.all(
          (data ?? []).map(async row => ({
            id: row.id,
            f_name: row.f_name,
            m_name: row.m_name,
            l_name: row.l_name,
            ext_name: row.ext_name,
            ...(isAdmin
              ? {
                  created_at: row.created_at, email: row.email,
                  phone: await decryptPhone(row.phone)
                }
              : {})
          }))
        )

        return json(rows)
      }

      // CREATE EMPLOYEE
      if (action === 'employee_create') {
        const v = body.values ?? {}

        if (
          !required(v.f_name) ||
          !required(v.l_name) ||
          !validEmail(v.email) ||
          !validPhone(v.phone)
        ) {
          return json({
            error: 'First name, last name, valid email, and valid phone are required'
          }, 400)
        }

        const payload = {
          f_name: v.f_name.trim(),
          m_name: String(v.m_name ?? '').trim(),
          l_name: v.l_name.trim(),
          ext_name: String(v.ext_name ?? '').trim(),
          email: v.email.trim().toLowerCase(),
          phone: await encryptPhone(v.phone.trim())
        }

        const { data, error } = await admin
          .from('ems-employees')
          .insert(payload)
          .select('*')
          .single()

        if (error) throw error

        return json({
          id: data.id,
          f_name: data.f_name,
          m_name: data.m_name,
          l_name: data.l_name,
          ext_name: data.ext_name,
          ...(isAdmin
            ? {
                created_at: data.created_at, email: data.email,
                phone: v.phone.trim()
              }
            : {})
        }, 201)
      }

      // UPDATE EMPLOYEE
      if (action === 'employee_update') {
        if (!required(body.id))
          return json({ error: 'Employee ID is required' }, 400)

        const v = body.values ?? {}

        if (!required(v.f_name) || !required(v.l_name))
          return json({
            error: 'First name and last name are required'
          }, 400)

        const payload: Record<string, unknown> = {
          f_name: v.f_name.trim(),
          m_name: String(v.m_name ?? '').trim(),
          l_name: v.l_name.trim(),
          ext_name: String(v.ext_name ?? '').trim()
        }

        if (isAdmin) {
          if (!validEmail(v.email) || !validPhone(v.phone))
            return json({
              error: 'Enter a valid email and phone number'
            }, 400)

          payload.email = v.email.trim().toLowerCase()
          payload.phone = await encryptPhone(v.phone.trim())
        }

        const { data, error } = await admin
          .from('ems-employees')
          .update(payload)
          .eq('id', body.id)
          .select('*')
          .single()

        if (error) throw error

        return json({
          id: data.id,
          f_name: data.f_name,
          m_name: data.m_name,
          l_name: data.l_name,
          ext_name: data.ext_name,
          ...(isAdmin
            ? {
                created_at: data.created_at, email: data.email,
                phone: await decryptPhone(data.phone)
              }
            : {})
        })
      }

      // DELETE EMPLOYEE
      if (action === 'employee_delete') {
        if (!required(body.id))
          return json({ error: 'Employee ID is required' }, 400)

        const { error } = await admin
          .from('ems-employees')
          .delete()
          .eq('id', body.id)

        if (error) throw error

        return json({ success: true })
      }
    }

    return json({ error: 'Unknown action' }, 400)

  } catch (error) {
    console.error('EMS operation failed', error instanceof Error ? error.name : 'Database error')
    const message = error instanceof Error && error.message.startsWith('PHONE_ENCRYPTION_KEY')
      ? 'Check PHONE_ENCRYPTION_KEY in Edge Function secrets.'
      : error instanceof Error && error.name === 'OperationError'
        ? 'Unable to decrypt phone. Check the original encryption key and stored data.'
        : 'Request failed. Check the Edge Function configuration and logs.'
    return json({ error: message }, 500)
  }
})
