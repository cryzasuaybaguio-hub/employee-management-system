import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import {
  LuEye,
  LuEyeOff,
  LuMail,
  LuLockKeyhole,
  LuArrowRight,
  LuShieldCheck,
  LuCircleAlert
} from 'react-icons/lu'

import { supabase } from '@/lib/supabase'

export default function LoginForm() {

  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setLoading(true)

    try {
      const { error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password
        })

      if (authError) {
        setError(authError.message)
        return
      }

      const destination =
        (location.state as {
          from?: { pathname?: string }
        } | null)?.from?.pathname || '/dashboard'

      navigate(destination, { replace: true })

    } catch {
      setError('Unable to connect. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>

      {/* LOGIN ICON */}
      <div className="login-main-icon">
        <LuShieldCheck />
      </div>

      {/* LOGIN TITLE */}
      <h2>Welcome back!</h2>

      <p className="login-subtitle">
        Sign in to access your workspace.
      </p>

      {/* EMAIL */}
      <div className="login-field">

        <label htmlFor="email">Email Address</label>

        <div className="login-input">
          <LuMail />

          <input
            id="email"
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

      </div>

      {/* PASSWORD */}
      <div className="login-field">

        <label htmlFor="password">Password</label>

        <div className="login-input">
          <LuLockKeyhole />

          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <button
            type="button"
            className="password-toggle"
            aria-label={
              showPassword ? 'Hide password' : 'Show password'
            }
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <LuEyeOff /> : <LuEye />}
          </button>

        </div>

      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="login-error" role="alert">
          <LuCircleAlert />
          {error}
        </div>
      )}

      {/* SIGN IN BUTTON */}
      <button
        type="submit"
        className="login-submit"
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="login-spinner"></span>
            Signing in...
          </>
        ) : (
          <>
            Sign In
            <LuArrowRight />
          </>
        )}
      </button>

      <div className="login-security">
        <LuLockKeyhole />
        Authorized personnel only
      </div>

    </form>
  )
}