
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

export interface AppProfile {
  id: string
  full_name: string
  email: string
  is_admin: boolean
}

interface AuthContextValue {
  session: Session | null
  authUser: User | null
  profile: AppProfile | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<AppProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let revision = 0
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, next) => {
      const current = ++revision
      setSession(next)
      setProfile(null)
      setLoading(Boolean(next))
      if (!next) return

      // Start Supabase calls after the auth listener releases its lock.
      setTimeout(async () => {
        if (current !== revision) return
        try {
          const { data: { user }, error } = await supabase.auth.getUser()
          if (error || user?.id !== next.user.id || current !== revision) return
          const result = await supabase.from('ems-users')
            .select('id,full_name,email,is_admin').eq('id', user.id).maybeSingle()
          if (current === revision && !result.error) setProfile(result.data)
        } finally {
          if (current === revision) setLoading(false)
        }
      }, 0)
    })
    return () => {
      ++revision
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(
    () => ({
      session,
      authUser: session?.user ?? null,
      profile,
      loading,
      signOut: async () => {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      },
    }),
    [session, profile, loading],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
