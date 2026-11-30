import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ensureProfile } from '../api'
import { getSupabaseClient } from '../supabase'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setIsSubmitting(true)

    try {
      const { data, error: signinError } = await getSupabaseClient().auth.signInWithPassword({
        email,
        password,
      })

      if (signinError) throw signinError
      await ensureProfile(data.user.id)
      setMessage('You are signed in.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="app user-login-page">
      <h1>Sign in</h1>

      <form onSubmit={handleSubmit} className="user-login-form">
        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
          />
        </div>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <p>Don't have an account? <Link to="/signup">Sign up</Link></p>

      {error && <p className="error">{error}</p>}
      {message && <p role="status">{message}</p>}
    </main>
  )
}

export default Login
