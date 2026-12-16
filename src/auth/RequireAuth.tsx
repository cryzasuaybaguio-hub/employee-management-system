import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Button, Center, Spinner, Stack, Text } from '@chakra-ui/react'
import { useAuth } from '@/auth/AuthProvider'

export default function RequireAuth({ adminOnly = false }: { adminOnly?: boolean }) {
  const { signOut, session, profile, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Center minH='100dvh'><Stack align='center'><Spinner /><Text>Loading account…</Text></Stack></Center>
  if (!session) return <Navigate to='/login' replace state={{ from: location }} />
  if (!profile) return <Center minH='100dvh'><Text color='fg.error'>Your account profile is not configured. Contact an administrator.</Text><Button onClick={() => void signOut()}>Log out</Button></Center>
  if (adminOnly && !profile.is_admin) return <Navigate to='/dashboard' replace />
  return <Outlet />
}
