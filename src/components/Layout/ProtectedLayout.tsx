import { Outlet } from 'react-router-dom'
import { LuCalendarDays } from 'react-icons/lu'
import Header from './Header'
import { useAuth } from '@/auth/AuthProvider'

export default function ProtectedLayout() {
  const { profile } = useAuth()

  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

  return (
    <div className="app-layout">
      <Header />

      <div className="main-wrapper">
        <header className="topbar">
          <div className="current-date">
            <LuCalendarDays />
            {date}
          </div>

          <div className="user-profile">
            <div className="user-avatar">
              {profile?.full_name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <h4>{profile?.full_name}</h4>
              <p>
                {profile?.is_admin
                  ? 'Administrator'
                  : 'Regular User'}
              </p>
            </div>
          </div>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}