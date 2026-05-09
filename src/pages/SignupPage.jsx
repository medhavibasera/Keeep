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
          <path
            d="M2 0h28a2 2 0 0 1 2 2v36l-16-9-16 9V2a2 2 0 0 1 2-2z"
            fill="#534AB7"
          />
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

export default function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    setUser(name)

    if (data.session) {
      // Email confirmation disabled — session issued immediately
      navigate('/')
    } else {
      // Email confirmation required — show check-email message
      setEmailSent(true)
    }
  }

  if (emailSent) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="w-full max-w-[420px] flex flex-col items-center gap-5 text-center">
          <BookmarkLogo />
          <div
            className="w-full rounded-2xl px-5 py-6"
            style={{ backgroundColor: '#EEEDFE' }}
          >
            <p className="text-lg font-bold mb-1" style={{ color: '#26215C' }}>
              Check your email
            </p>
            <p className="text-sm" style={{ color: '#534AB7' }}>
              We sent a confirmation link to <strong>{email}</strong>.
              Open it to activate your account and sign in.
            </p>
          </div>
          <Link to="/login" className="text-sm font-medium" style={{ color: '#534AB7' }}>
            Back to sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-[420px]">
        <BookmarkLogo />

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Create your account</h1>
        <p className="text-sm text-gray-500 mb-7">Start tracking every subscription in one place</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700" htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#534AB7] focus:ring-2 focus:ring-[#534AB7]/20 transition"
            />
          </div>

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
              autoComplete="new-password"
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
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium" style={{ color: '#534AB7' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
