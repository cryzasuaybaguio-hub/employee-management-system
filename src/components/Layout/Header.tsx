import { NavLink, useNavigate } from 'react-router-dom'
import {
  LuLayoutDashboard,
  LuUsers,
  LuShieldCheck,
  LuLogOut,
  LuBuilding2
} from 'react-icons/lu'
import { useAuth } from '@/auth/AuthProvider'

export default function Header() {
  const navigate = useNavigate()
  const { profile, signOut } = useAuth()

  const handleLogout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <LuBuilding2 />
        </div>
        <h2>Employee Management System</h2>
      </div>

      <p className="menu-label">WORKSPACE</p>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard">
          <LuLayoutDashboard />
          Dashboard
        </NavLink>

        <NavLink to="/employees">
          <LuUsers />
          Employees
        </NavLink>

        {profile?.is_admin && (
          <NavLink to="/users">
            <LuShieldCheck />
            Users
          </NavLink>
        )}
      </nav>

      <button
        className="logout-btn"
        onClick={handleLogout}
      >
        <LuLogOut />
        Log out
      </button>
    </aside>
  )
}