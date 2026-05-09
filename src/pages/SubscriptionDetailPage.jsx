import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  IconArrowLeft,
  IconUsers,
  IconArrowDown,
  IconGift,
  IconAlertCircle,
  IconSchool,
  IconCoin,
  IconBulb,
  IconPlayerPause,
  IconX,
  IconCheck,
} from '@tabler/icons-react'
import { brandFor } from '../lib/brand'

// ─── static data ──────────────────────────────────────────────────────────────

function fmtMoney(n) {
  return `$${n.toFixed(2)}`
}

function fmtDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

const USAGE_PCT = {
  'Netflix': 68, 'Adobe CC': 30, 'Spotify': 85,
  'Notion Pro': 40, 'YouTube Premium': 55,
}

const STARTED = {
  'Netflix': 'Jan 2024', 'Adobe CC': 'Apr 2026', 'Spotify': 'Mar 2023',
  'Notion Pro': 'Nov 2024', 'YouTube Premium': 'Jun 2025',
}

const TOTAL_SPENT = {
  'Netflix': 271.83, 'Adobe CC': 0, 'Spotify': 296.73,
  'Notion Pro': 304.00, 'YouTube Premium': 167.88,
}

const SUGGESTION_STYLES = {
  green: { bg: '#F0FDF4', border: '#BBF7D0', title: '#166534', iconColor: '#16A34A', iconBg: '#DCFCE7' },
  amber: { bg: '#FFFBEB', border: '#FDE68A', title: '#92400E', iconColor: '#D97706', iconBg: '#FEF3C7' },
  blue:  { bg: '#EFF6FF', border: '#BFDBFE', title: '#1E40AF', iconColor: '#2563EB', iconBg: '#DBEAFE' },
}

const SUGGESTIONS = {
  'Netflix': [
    { color: 'green', icon: IconUsers,       title: 'Share your plan',       body: 'Add up to 4 members and split the cost — save up to $12/mo together.' },
    { color: 'amber', icon: IconArrowDown,   title: 'Switch to Basic',       body: 'The ad-supported plan saves $7/mo with no noticeable quality difference.' },
    { color: 'blue',  icon: IconGift,        title: 'Check carrier bundles', body: 'Some mobile plans include Netflix free — you may already be covered.' },
  ],
  'Adobe CC': [
    { color: 'amber', icon: IconAlertCircle, title: 'Cancel before charge',  body: 'Your trial ends soon — cancel now to avoid the $54.99/mo charge.' },
    { color: 'green', icon: IconArrowDown,   title: 'Switch to single app',  body: 'Photoshop only costs $22.99/mo — save $32 if you use just one app.' },
    { color: 'blue',  icon: IconSchool,      title: 'Student discount',      body: 'Verify your student status for 60% off Adobe CC at just $19.99/mo.' },
  ],
  'Spotify': [
    { color: 'green', icon: IconUsers,       title: 'Go Duo or Family',      body: 'Split a Family plan 6 ways — $2.83/person instead of $10.99 solo.' },
    { color: 'green', icon: IconCoin,        title: 'Annual billing',        body: 'Switch to annual and save $13.08 — equivalent to a free month.' },
    { color: 'blue',  icon: IconBulb,        title: 'Student plan',          body: 'Eligible students pay $5.99/mo — nearly half the regular price.' },
  ],
  'Notion Pro': [
    { color: 'blue',  icon: IconArrowDown,   title: 'Try the free tier',     body: 'Most solo users never hit free plan limits. Downgrade and save $16/mo.' },
    { color: 'amber', icon: IconCoin,        title: 'Annual saves 20%',      body: 'Switch to annual billing and pay $12.80/mo instead of $16.' },
    { color: 'green', icon: IconUsers,       title: 'Split a team plan',     body: 'Invite teammates and reduce your share to $8/member per month.' },
  ],
  'YouTube Premium': [
    { color: 'green', icon: IconUsers,       title: 'Family plan',           body: 'Cover up to 5 members for $22.99/mo — just $4.60 each.' },
    { color: 'amber', icon: IconSchool,      title: 'Student pricing',       body: 'Verify student status for $7.99/mo and save $6 every month.' },
    { color: 'blue',  icon: IconCoin,        title: 'Annual billing',        body: 'Pay $107.99/yr and save $59.89 compared to monthly billing.' },
  ],
}

const ALTERNATIVES = {
  'Netflix':         { name: 'Hulu (with ads)',        price: 7.99 },
  'Adobe CC':        { name: 'Affinity Suite',         price: 0,    note: 'one-time $169.99' },
  'Spotify':         { name: 'Amazon Music Unlimited', price: 8.99 },
  'Notion Pro':      { name: 'Craft',                  price: 2.99 },
  'YouTube Premium': { name: 'Nebula',                 price: 5.00 },
}

// ─── components ───────────────────────────────────────────────────────────────

function InfoRow({ label, value, last }) {
  return (
    <div
      className="flex items-center justify-between py-3"
      style={{ borderBottom: last ? 'none' : '1px solid #F3F4F6' }}
    >
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-xs font-semibold text-gray-800">{value}</span>
    </div>
  )
}

function StatusBadge({ status }) {
  const cfg = status === 'trial'
    ? { bg: '#FEF3C7', color: '#D97706', label: 'Trial' }
    : { bg: '#D1FAE5', color: '#059669', label: 'Active' }
  return (
    <span
      className="text-[10px] font-semibold px-2.5 py-1 rounded-full"
      style={{ backgroundColor: cfg.bg, color: cfg.color }}
    >
      {cfg.label}
    </span>
  )
}

function UsageBar({ name }) {
  const pct      = USAGE_PCT[name] ?? 50
  const barColor = pct > 70 ? '#DC2626' : pct > 50 ? '#D97706' : '#059669'
  const label    = pct > 70 ? 'High usage' : pct > 50 ? 'Moderate usage' : 'Low usage'
  return (
    <div className="rounded-xl bg-white px-4 py-4" style={{ border: '1px solid #E5E7EB' }}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Monthly usage</p>
        <span className="text-xs font-bold" style={{ color: barColor }}>{pct}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden mb-2">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
      <p className="text-xs text-gray-400">{label} · {pct} active days this month</p>
    </div>
  )
}

function SuggestionCard({ icon: Icon, title, body, color }) {
  const s = SUGGESTION_STYLES[color]
  return (
    <div
      className="rounded-xl px-4 py-3.5 flex gap-3"
      style={{ backgroundColor: s.bg, border: `1px solid ${s.border}` }}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
        style={{ backgroundColor: s.iconBg }}
      >
        <Icon size={15} color={s.iconColor} strokeWidth={2.2} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold" style={{ color: s.title }}>{title}</p>
        <p className="text-xs text-gray-500 mt-0.5 leading-snug">{body}</p>
      </div>
    </div>
  )
}

function AlternativeCard({ sub }) {
  const alt = ALTERNATIVES[sub.name]
  if (!alt) return null
  const savings = sub.amount - alt.price
  return (
    <div className="rounded-xl bg-white px-4 py-4" style={{ border: '1px solid #E5E7EB' }}>
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">
        Cheaper alternative
      </p>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500 shrink-0">
          {alt.name[0]}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">{alt.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">{alt.note ?? `${fmtMoney(alt.price)}/mo`}</p>
        </div>
        {savings > 0 && (
          <span
            className="shrink-0 rounded-full px-3 py-1 text-[11px] font-bold"
            style={{ backgroundColor: '#D1FAE5', color: '#059669' }}
          >
            save {fmtMoney(savings)}/mo
          </span>
        )}
      </div>
    </div>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function SubscriptionDetailPage() {
  const { state } = useLocation()
  const navigate  = useNavigate()
  const sub       = state?.sub

  useEffect(() => {
    if (!sub) navigate(-1, { replace: true })
  }, [])

  if (!sub) return null

  const { bg, text, label, si } = brandFor(sub.name)
  const suggestions = SUGGESTIONS[sub.name] ?? []
  const started     = STARTED[sub.name]     ?? '—'
  const totalSpent  = TOTAL_SPENT[sub.name] ?? 0

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
    <div className="w-full max-w-[420px] bg-white min-h-screen flex flex-col">

      {/* topbar */}
      <div className="flex items-center gap-3 px-4 py-4 bg-white border-b border-gray-100 shrink-0">
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-100 transition active:scale-95"
          aria-label="Back"
        >
          <IconArrowLeft size={17} color="#374151" strokeWidth={2.2} />
        </button>
        <span className="text-base font-semibold text-gray-900">Subscription details</span>
      </div>

      {/* scrollable content */}
      <div className="flex-1 overflow-y-auto">

        {/* hero */}
        <div
          className="flex flex-col items-center py-8 px-5 gap-3"
          style={{ backgroundColor: bg }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'rgba(255,255,255,0.55)' }}
          >
            {si
              ? <svg viewBox="0 0 24 24" width={30} height={30} style={{ fill: text }}><path d={si.path} /></svg>
              : <span className="text-2xl font-bold" style={{ color: text }}>{sub.name[0]}</span>
            }
          </div>
          <div className="text-center">
            <p className="text-xl font-bold" style={{ color: text }}>{sub.name}</p>
            <p className="text-sm mt-0.5" style={{ color: text, opacity: 0.65 }}>{label} plan</p>
          </div>
          <div
            className="flex items-baseline gap-1 mt-1 px-5 py-2 rounded-full"
            style={{ backgroundColor: 'rgba(255,255,255,0.55)' }}
          >
            <span className="text-2xl font-bold" style={{ color: text }}>{fmtMoney(sub.amount)}</span>
            <span className="text-sm font-medium" style={{ color: text, opacity: 0.65 }}>/{sub.cycle}</span>
          </div>
        </div>

        {/* body */}
        <div className="flex flex-col gap-4 px-3.5 py-4 bg-gray-50">

          {/* info card */}
          <div className="rounded-xl bg-white px-4 py-1" style={{ border: '1px solid #E5E7EB' }}>
            <InfoRow label="Next renewal" value={fmtDate(sub.renewsAt)} />
            <InfoRow label="Started"      value={started} />
            <InfoRow label="Total spent"  value={fmtMoney(totalSpent)} />
            <InfoRow label="Status"       value={<StatusBadge status={sub.status} />} last />
          </div>

          {/* usage bar */}
          <UsageBar name={sub.name} />

          {/* smart suggestions */}
          {suggestions.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2.5 px-1">
                Smart suggestions
              </p>
              <div className="flex flex-col gap-2.5">
                {suggestions.map((s, i) => (
                  <SuggestionCard key={i} {...s} />
                ))}
              </div>
            </div>
          )}

          {/* cheaper alternative */}
          <AlternativeCard sub={sub} />

          {/* action row */}
          <div className="flex gap-2.5 pt-1 pb-4">
            <button
              className="flex-1 rounded-xl py-3.5 text-xs font-semibold flex flex-col items-center gap-1.5 transition active:scale-95"
              style={{ backgroundColor: '#FFFBEB', color: '#D97706', border: '1px solid #FDE68A' }}
            >
              <IconPlayerPause size={17} strokeWidth={2} />
              Pause
            </button>
            <button
              onClick={() => navigate('/cancel', { state: { sub } })}
              className="flex-1 rounded-xl py-3.5 text-xs font-semibold flex flex-col items-center gap-1.5 transition active:scale-95"
              style={{ backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}
            >
              <IconX size={17} strokeWidth={2.2} />
              Cancel
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 rounded-xl py-3.5 text-xs font-semibold flex flex-col items-center gap-1.5 transition active:scale-95"
              style={{ backgroundColor: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' }}
            >
              <IconCheck size={17} strokeWidth={2.5} />
              Keep
            </button>
          </div>

        </div>
      </div>
    </div>
    </div>
  )
}
