export const validEmail = (v: unknown): v is string =>
  typeof v === 'string' && v.trim().length <= 254 &&
  /^[^\s@.]+(?:\.[^\s@.]+)*@[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)*\.[a-z]{2,}$/i.test(v.trim())

export function validPhone(v: unknown): v is string {
  if (typeof v !== 'string') return false
  const digits = v.replace(/\D/g, '').length
  return digits >= 7 && digits <= 15 && v.trim().length <= 25 &&
    /^\+?(?:\(\d+\)|\d+)(?:[ -](?:\(\d+\)|\d+))*$/.test(v.trim())
}

export function nameProblem(v: { f_name?: unknown, l_name?: unknown, m_name?: unknown, ext_name?: unknown }) {
  for (const [label, value] of [['First name',v.f_name],['Last name',v.l_name],
    ['Middle name',v.m_name ?? ''],['Extension',v.ext_name ?? '']]) {
    if (typeof value !== 'string') return 'Use text for names.'
    const name = value.trim()
    if (!name && (label === 'First name' || label === 'Last name')) return label + ' is required.'
    if (name && (name.length > 80 || !/^\p{L}[\p{L}\p{M} .’‘\x27-]*$/u.test(name)))
      return label + ' must start with a letter. Use up to 80 letters, spaces, periods, apostrophes or hyphens.'
  }
  return ''
}
