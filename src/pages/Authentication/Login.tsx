import {
  LuBuilding2,
  LuUsers,
  LuShieldCheck,
  LuClipboardList
} from 'react-icons/lu'

import LoginForm from '@/components/Authentication/LoginForm'

export default function Login() {
  return (
    <div className="login-page">

      {/* LEFT PANEL */}
      <div className="login-left">

        <div className="login-circle circle-one"></div>
        <div className="login-circle circle-two"></div>

        <div className="login-brand">
          <div className="login-brand-icon">
            <LuBuilding2 />
          </div>

          <span>EMS</span>
        </div>

        <div className="login-intro">

          <p className="login-tagline">
            EMPLOYEE MANAGEMENT
          </p>

          <h1>
            Employee
            <br />
            Management
            <br />
            System
          </h1>

          <p className="login-description">
            Manage employee records and user accounts
            in one centralized workspace.
          </p>

          <div className="login-features">

            <div>
              <LuUsers />
              Employee Management
            </div>

            <div>
              <LuShieldCheck />
              Role-Based Access
            </div>

            <div>
              <LuClipboardList />
              Centralized Records
            </div>

          </div>

        </div>

        <div className="login-footer">
          © {new Date().getFullYear()} Employee Management System
        </div>

      </div>

      {/* RIGHT PANEL */}
      <div className="login-right">

        <div className="login-container">
          <LoginForm />
        </div>

      </div>

    </div>
  )
}