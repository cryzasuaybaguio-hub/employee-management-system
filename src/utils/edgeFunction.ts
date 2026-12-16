import { supabase } from '@/lib/supabase'

export async function callEmsFunction<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('ems-admin', { body })
  if (error) {
    const response = error.context
    const detail = response instanceof Response ? await response.json().catch(() => null) : null
    throw new Error(detail?.error || detail?.message || error.message || 'Request failed.')
  }
  if (data?.error) throw new Error(String(data.error))
  return data as T
}
