import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'

import {
  LuLockKeyhole,
  LuEye,
  LuEyeOff,
  LuShieldCheck,
  LuCircleAlert,
  LuArrowRight
} from 'react-icons/lu'

import { useAuth } from '@/auth/AuthProvider'
import { supabase } from '@/lib/supabase'

export default function SetPassword() {
  const { session, loading } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setSaving(true)

    try {
      const { error: changeError } =
        await supabase.auth.updateUser({ password })

      if (changeError) {
        setError(changeError.message)
        return
      }

      navigate('/dashboard', { replace: true })

    } catch {
      setError('Unable to save password. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="password-page">

      <div className="password-card">

        <div className="login-main-icon">
          <LuShieldCheck />
        </div>

        {loading ? (
          <p>Verifying invitation...</p>
        ) : !session ? (
          <>
            <h2>Invalid Invitation</h2>

            <p className="login-subtitle">
              Your invitation link is invalid or expired.
              Please contact your administrator.
            </p>

            <Link to="/login" className="login-submit">
              Back to Login
            </Link>
          </>
        ) : (
          <form onSubmit={submit} className="login-form">

            <h2>Set your password</h2>

            <p className="login-subtitle">
              Create a password to complete your account setup.
            </p>

            {/* NEW PASSWORD */}
            <div className="login-field">

              <label htmlFor="new-password">
                New Password
              </label>

              <div className="login-input">
                <LuLockKeyhole />

                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter new password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <LuEyeOff /> : <LuEye />}
                </button>

              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="login-field">

              <label htmlFor="confirm-password">
                Confirm Password
              </label>

              <div className="login-input">
                <LuLockKeyhole />

                <input
                  id="confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label="Toggle confirm password visibility"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? <LuEyeOff /> : <LuEye />}
                </button>

              </div>
            </div>

            <div className="password-requirement">
              <LuShieldCheck />
              Use at least 8 characters.
            </div>

            {error && (
              <div className="login-error" role="alert">
                <LuCircleAlert />
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Password'}
              <LuArrowRight />
            </button>

          </form>
        )}

        <div className="login-security">
          <LuLockKeyhole />
          Employee Management System
        </div>

      </div>

    </div>
  )
}