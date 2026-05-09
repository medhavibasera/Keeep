import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { setUser } from '../lib/storage'

function BookmarkLogo() {
  return (
    <div className="flex flex-col items-center gap-4 mb-10">
      <div
        className="flex items-center justify-center rounded-2xl"
        style={{ width: 72, height: 72, backgroundColor: '#EEEDFE' }}
      >
        <svg width="32" height="40" viewBox="0 0 32 40" fill="none">
          {/* bookmark body */}
          <path
            d="M2 0h28a2 2 0 0 1 2 2v36l-16-9-16 9V2a2 2 0 0 1 2-2z"
            fill="#534AB7"
          />
          {/* notch cut from top */}
          <path d="M16 0l-5 6h10l-5-6z" fill="#EEEDFE" />
        </svg>
      </div>
      <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>
        <span style={{ color: '#26215C' }}>Kee</span>
        <span style={{ color: '#534AB7' }}>ep</span>
      </span>
    </div>
  )
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    const name = data.user?.user_metadata?.name ?? email.split('@')[0]
    setUser(name)
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-[420px]">
        <BookmarkLogo />

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
        <p className="text-sm text-gray-500 mb-7">Sign in to track your subscriptions</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#534AB7] focus:ring-2 focus:ring-[#534AB7]/20 transition"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#534AB7] focus:ring-2 focus:ring-[#534AB7]/20 transition"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-60"
            style={{ backgroundColor: '#534AB7' }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Don't have an account?{' '}
          <Link to="/signup" className="font-medium" style={{ color: '#534AB7' }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
