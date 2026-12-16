import { Link } from 'react-router-dom'
import {
  LuUsers,
  LuShieldCheck,
  LuUserRound,
  LuArrowRight,
  LuBuilding2
} from 'react-icons/lu'
import { useAuth } from '@/auth/AuthProvider'
import { useEmployees } from '@/hooks/useEmployees'
import { useUsers } from '@/hooks/useUsers'

function UserCard() {
  const { users, loading } = useUsers()

  return (
    <Link to="/users" className="stat-card">
      <div className="stat-icon purple">
        <LuShieldCheck />
      </div>

      <div>
        <p>Total Users</p>
        <h2>{loading ? '...' : users.length}</h2>
      </div>

      <LuArrowRight className="card-arrow" />
    </Link>
  )
}

export default function Dashboard() {
  const { profile } = useAuth()
  const { employees, loading, isAdmin, problem } = useEmployees()

  return (
    <div className="dashboard">

      <div className="welcome-banner">
        <div>
          <p className="welcome-label">DASHBOARD</p>

          <h1>
            Welcome, {profile?.full_name?.split(' ')[0]}!
          </h1>

          <p>Here's your workspace overview.</p>
        </div>

        <LuBuilding2 className="banner-icon" />
      </div>

      <div className="stats-grid">
        <Link to="/employees" className="stat-card">
          <div className="stat-icon blue">
            <LuUsers />
          </div>

          <div>
            <p>Total Employees</p>
            <h2>{loading ? '...' : problem ? '—' : employees.length}</h2>
          </div>

          <LuArrowRight className="card-arrow" />
        </Link>

        {isAdmin && <UserCard />}

        <div className="stat-card">
          <div className="stat-icon green">
            <LuUserRound />
          </div>

          <div>
            <p>Your Role</p>
            <h2>{isAdmin ? 'Administrator' : 'Regular User'}</h2>
          </div>
        </div>
      </div>

      <div className="employee-overview">
        <div className="overview-header">
          <h2>Employee Overview</h2>

          <Link to="/employees">
            View All <LuArrowRight />
          </Link>
        </div>

        {loading ? (
          <p className="empty-message">Loading employees...</p>
        ) : problem ? (
          <p className="empty-message">{problem}</p>
        ) : employees.length === 0 ? (
          <p className="empty-message">No employees found.</p>
        ) : (
          employees.slice(0, 5).map((employee) => (
            <div className="employee-row" key={employee.id}>
              <div className="employee-avatar">
                {employee.f_name.charAt(0)}
                {employee.l_name.charAt(0)}
              </div>

              <div className="employee-info">
                <h4>
                  {employee.f_name} {employee.m_name}{' '}
                  {employee.l_name} {employee.ext_name}
                </h4>

                {isAdmin && <p>{employee.email}</p>}
              </div>

              <span className="employee-badge">Employee</span>
            </div>
          ))
        )}
      </div>

    </div>
  )
}