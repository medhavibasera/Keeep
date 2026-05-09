import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  IconLayoutDashboard,
  IconCircleMinus,
  IconSparkles,
  IconBell,
  IconClock,
} from '@tabler/icons-react'
import { getUser, getSubscriptions } from '../lib/storage'

// ─── helpers ─────────────────────────────────────────────────────────────────

function getDaysUntil(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.ceil((new Date(dateStr) - today) / 86400000)
}

function fmtDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function fmtMoney(n) {
  return `$${n.toFixed(2)}`
}

function getAlerts(subs) {
  return subs.filter(s => {
    if (s.status === 'trial') return true
    return getDaysUntil(s.renewsAt) <= 7
  })
}

// ─── sub-components ───────────────────────────────────────────────────────────

function BookmarkMark() {
  return (
    <div
      className="flex items-center justify-center rounded-xl shrink-0"
      style={{ width: 36, height: 36, backgroundColor: '#EEEDFE' }}
    >
      <svg width="16" height="20" viewBox="0 0 32 40" fill="none">
        <path d="M2 0h28a2 2 0 0 1 2 2v36l-16-9-16 9V2a2 2 0 0 1 2-2z" fill="#534AB7" />
        <path d="M16 0l-5 6h10l-5-6z" fill="#EEEDFE" />
      </svg>
    </div>
  )
}

function getInitials(name) {
  if (!name) return '?'
  return name.trim().split(/\s+/).map(w => w[0].toUpperCase()).slice(0, 2).join('')
}

function AlertItem({ sub }) {
  const isDanger = sub.status === 'trial'
  const days     = getDaysUntil(sub.renewsAt)
  const bg       = isDanger ? '#FCEBEB' : '#FAEEDA'
  const color    = isDanger ? '#A32D2D' : '#854F0B'
  const Icon     = isDanger ? IconClock : IconBell
  const text     = isDanger
    ? `Trial ends in ${days} day${days !== 1 ? 's' : ''} — ${sub.name} ${fmtMoney(sub.amount)}/mo starts ${fmtDate(sub.renewsAt)}`
    : `Renewing in ${days} day${days !== 1 ? 's' : ''} — ${sub.name} ${fmtMoney(sub.amount)} on ${fmtDate(sub.renewsAt)}`

  return (
    <div className="flex items-center rounded-xl" style={{ backgroundColor: bg, padding: '11px 14px', gap: 10 }}>
      <Icon size={15} color={color} strokeWidth={2} className="shrink-0" />
      <span style={{ fontSize: 13, color, lineHeight: 1.4 }}>{text}</span>
    </div>
  )
}

// ─── nav config ───────────────────────────────────────────────────────────────

const NAV_TABS = [
  { label: 'Dashboard', path: '/',        icon: IconLayoutDashboard },
  { label: 'Cancel',    path: '/cancel',  icon: IconCircleMinus },
  { label: 'Discover',  path: '/discover', icon: IconSparkles },
]

// ─── shell ────────────────────────────────────────────────────────────────────

export default function AppShell({ title, subtitle, children, actions }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const userName = getUser()
  const initials = getInitials(userName)

  const [bellOpen, setBellOpen] = useState(false)
  const [wiggle,   setWiggle]   = useState(false)
  const [tip,      setTip]      = useState(false)

  const subs   = getSubscriptions()
  const alerts = getAlerts(subs)
  const count  = alerts.length

  // wiggle every 7 seconds when there are alerts
  useEffect(() => {
    if (count === 0) return
    const id = setInterval(() => {
      setWiggle(true)
      setTimeout(() => setWiggle(false), 700)
    }, 7000)
    return () => clearInterval(id)
  }, [count])

  // session tip: show once per session after 800ms, hide after 3s
  useEffect(() => {
    if (count === 0) return
    if (sessionStorage.getItem('keeep_tip_shown')) return
    const show = setTimeout(() => {
      setTip(true)
      sessionStorage.setItem('keeep_tip_shown', '1')
      setTimeout(() => setTip(false), 3000)
    }, 800)
    return () => clearTimeout(show)
  }, [])

  return (
    <div className="flex justify-center bg-gray-100 min-h-screen">
      <div
        className="relative flex flex-col bg-white w-full min-h-screen"
        style={{ maxWidth: 420 }}
      >
        {/* Topbar */}
        <div className="flex items-center justify-between px-4 pt-5 pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <BookmarkMark />
            <span style={{ fontSize: 20, fontWeight: 500, letterSpacing: '-0.01em' }}>
              <span style={{ color: '#26215C' }}>Kee</span>
              <span style={{ color: '#534AB7' }}>ep</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {actions}

            {/* Bell button — lives in topbar so bottom nav stays at 3 tabs */}
            <div className="relative">
              <button
                onClick={() => setBellOpen(true)}
                className="w-8 h-8 rounded-full flex items-center justify-center transition active:scale-90"
                style={{ backgroundColor: '#EEEDFE' }}
                aria-label="Alerts"
              >
                <IconBell
                  size={16}
                  color="#534AB7"
                  strokeWidth={2}
                  className={wiggle ? 'bell-ring' : ''}
                />
              </button>
              {count > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 flex items-center justify-center rounded-full text-white font-semibold pointer-events-none"
                  style={{ fontSize: 8, backgroundColor: '#E24B4A', minWidth: 13, height: 13, padding: '0 2px' }}
                >
                  {count}
                </span>
              )}
              {/* session tip */}
              {tip && (
                <div
                  className="absolute top-full mt-2 right-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-white pointer-events-none z-50"
                  style={{ fontSize: 11, backgroundColor: '#26215C', boxShadow: '0 2px 8px rgba(0,0,0,0.18)' }}
                >
                  {count} alert{count !== 1 ? 's' : ''} need attention
                  <div
                    className="absolute right-3 bottom-full"
                    style={{ width: 0, height: 0, borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderBottom: '5px solid #26215C' }}
                  />
                </div>
              )}
            </div>

            <button
              onClick={() => navigate('/profile')}
              className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold shrink-0"
              style={{ backgroundColor: '#EEEDFE', color: '#534AB7' }}
              aria-label="Profile"
            >
              {initials}
            </button>
          </div>
        </div>

        {/* Optional page title block */}
        {(title || subtitle) && (
          <div className="px-4 pb-2 shrink-0">
            {title && <h1 className="text-xl font-bold text-gray-900">{title}</h1>}
            {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
        )}

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-3.5 pb-24">
          {children}
        </div>

        {/* Bottom nav */}
        <div
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full bg-white border-t border-gray-100 flex"
          style={{ maxWidth: 420 }}
        >
          {NAV_TABS.map(({ label, path, icon: Icon }) => {
            const active = pathname === path
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className="flex-1 flex flex-col items-center gap-1 py-3 transition-colors"
                style={{ color: active ? '#534AB7' : '#9CA3AF' }}
              >
                <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
                <span className="text-[11px] font-medium">{label}</span>
              </button>
            )
          })}
        </div>

        {/* Alert bottom sheet */}
        {bellOpen && (
          <div
            className="fixed inset-0 z-50 flex flex-col justify-end items-center"
            style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
            onClick={() => setBellOpen(false)}
          >
            <div
              className="w-full max-w-[420px] bg-white rounded-t-3xl px-5 pt-4 pb-10"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-gray-200 mx-auto mb-4" />
              <p className="text-base font-semibold text-gray-900 mb-3">
                Alerts
                {count > 0 && (
                  <span
                    className="ml-2 text-xs font-semibold rounded-full px-2 py-0.5"
                    style={{ backgroundColor: '#FCEBEB', color: '#A32D2D' }}
                  >
                    {count}
                  </span>
                )}
              </p>

              {count === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">
                  No alerts right now. You're all caught up!
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {alerts.map(s => <AlertItem key={s.id} sub={s} />)}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
