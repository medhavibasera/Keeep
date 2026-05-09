import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconRefresh, IconCheck, IconTrendingUp,
  IconBrandNetflix, IconBrandSpotify, IconBrandYoutube,
} from '@tabler/icons-react'
import AppShell from '../components/AppShell'
import { getSubscriptions } from '../lib/storage'
import { brandFor } from '../lib/brand'
import { SearchBar, FilterSortDropdown, applySubFilters } from '../components/SubFilters'

// ─── helpers ────────────────────────────────────────────────────────────────

function getDaysUntil(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.ceil((new Date(dateStr) - today) / 86400000)
}

function fmtMoney(n) {
  return `$${n.toFixed(2)}`
}

function fmtDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// tabler brand icons override for specific services
const CARD_ICONS = {
  'Netflix':         IconBrandNetflix,
  'Spotify':         IconBrandSpotify,
  'YouTube Premium': IconBrandYoutube,
}

// ─── hero card ───────────────────────────────────────────────────────────────

const BARS = [
  { h: 8,  color: '#3C3489' },
  { h: 12, color: '#534AB7' },
  { h: 16, color: '#7F77DD' },
  { h: 20, color: '#AFA9EC' },
]

function StatPill({ label, value, valueColor }) {
  return (
    <div
      className="flex-1 rounded-xl px-3 py-2.5 flex flex-col"
      style={{ backgroundColor: '#3C3489' }}
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: '#AFA9EC' }}>
        {label}
      </span>
      <span className="font-medium mt-1" style={{ fontSize: 16, color: valueColor }}>
        {value}
      </span>
    </div>
  )
}

function HeroCard({ totalMonthly, annualTotal, trialsEnding, renewingSoon }) {
  return (
    <div className="rounded-2xl p-6" style={{ backgroundColor: '#26215C' }}>
      {/* top row */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#AFA9EC' }}>
          Monthly spend
        </span>
        <div
          className="flex items-center gap-1 rounded-full px-3 py-1"
          style={{ backgroundColor: '#3C3489' }}
        >
          <IconTrendingUp size={13} color="#9FE1CB" strokeWidth={2} />
          <span className="font-medium" style={{ fontSize: 12, color: '#9FE1CB' }}>$12 vs last month</span>
        </div>
      </div>

      {/* amount */}
      <p className="text-white font-medium tracking-tight mt-1" style={{ fontSize: 42 }}>
        {fmtMoney(totalMonthly)}
      </p>

      {/* divider */}
      <div className="my-3.5" style={{ height: 1, backgroundColor: '#3C3489' }} />

      {/* stat pills + decorative bars */}
      <div className="flex items-end gap-2">
        <div className="flex gap-2 flex-1">
          <StatPill label="Annual"   value={fmtMoney(annualTotal)}  valueColor="#ffffff" />
          <StatPill label="Trials"   value={String(trialsEnding)}   valueColor="#EF9F27" />
          <StatPill label="Renewing" value={String(renewingSoon)}   valueColor="#F09595" />
        </div>
        <div className="flex items-end gap-1 pb-2.5">
          {BARS.map((b, i) => (
            <div key={i} style={{ width: 6, height: b.h, backgroundColor: b.color, borderRadius: 2 }} />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── subscription card ───────────────────────────────────────────────────────

function Badge({ status, days }) {
  if (status === 'trial') {
    return (
      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}>
        Trial
      </span>
    )
  }
  if (days <= 7) {
    return (
      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#FFEEEE', color: '#DC2626' }}>
        Soon
      </span>
    )
  }
  return (
    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#D1FAE5', color: '#059669' }}>
      Active
    </span>
  )
}

function SubscriptionCard({ sub, onClick }) {
  const { bg, text, label, si } = brandFor(sub.name)
  const days = getDaysUntil(sub.renewsAt)
  const TablerIcon = CARD_ICONS[sub.name]

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 rounded-xl px-3.5 py-3.5 bg-white text-left transition active:scale-[0.98]"
      style={{ border: '1px solid #E5E7EB' }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: bg }}
      >
        {TablerIcon
          ? <TablerIcon size={20} color={text} strokeWidth={1.8} />
          : si
            ? <svg viewBox="0 0 24 24" width={20} height={20} style={{ fill: text }}><path d={si.path} /></svg>
            : <span className="text-base font-bold" style={{ color: text }}>{sub.name[0]}</span>
        }
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">{sub.name}</p>
        <p className="text-xs text-gray-400 mt-0.5">{label} · {sub.cycle}</p>
      </div>

      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-sm font-bold" style={{ color: '#26215C' }}>{fmtMoney(sub.amount)}</span>
        <span className="text-[10px] text-gray-400">{fmtDate(sub.renewsAt)}</span>
        <Badge status={sub.status} days={days} />
      </div>
    </button>
  )
}

// ─── sync button + toast ──────────────────────────────────────────────────────

function SyncButton({ onClick, syncing }) {
  return (
    <button
      onClick={onClick}
      className="w-8 h-8 rounded-full flex items-center justify-center transition active:scale-90"
      style={{ backgroundColor: '#EEEDFE' }}
      aria-label="Sync subscriptions"
    >
      <IconRefresh
        size={16}
        color="#534AB7"
        strokeWidth={2.2}
        className={syncing ? 'animate-spin' : ''}
        style={{ animationDuration: '0.7s' }}
      />
    </button>
  )
}

function SyncToast({ visible, type }) {
  return (
    <div
      className="fixed left-1/2 -translate-x-1/2 z-50 w-full px-4"
      style={{ maxWidth: 420, bottom: 76, pointerEvents: visible ? 'auto' : 'none' }}
    >
      <div
        className="rounded-xl px-4 py-3 flex items-center gap-3"
        style={{
          backgroundColor: '#26215C',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(14px)',
          transition: 'opacity 0.28s ease, transform 0.28s ease',
        }}
      >
        {type === 'syncing' ? (
          <>
            <div
              className="w-4 h-4 rounded-full border-2 animate-spin shrink-0"
              style={{ borderColor: 'rgba(255,255,255,0.2)', borderTopColor: '#fff' }}
            />
            <span className="text-white font-medium" style={{ fontSize: 13 }}>
              Syncing your subscriptions...
            </span>
          </>
        ) : (
          <>
            <IconCheck size={15} color="#4ADE80" strokeWidth={2.5} className="shrink-0" />
            <span className="font-medium" style={{ fontSize: 13, color: '#4ADE80' }}>
              5 subscriptions synced successfully
            </span>
          </>
        )}
      </div>
    </div>
  )
}

// ─── page ────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const navigate = useNavigate()
  const [subs, setSubs] = useState(getSubscriptions)
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [sortBy, setSortBy] = useState('renewal')
  const [syncing, setSyncing] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastType, setToastType] = useState('syncing')

  function handleSync() {
    if (syncing) return
    setSyncing(true)
    setToastType('syncing')
    setToastVisible(true)
    setTimeout(() => {
      setSyncing(false)
      setToastType('success')
      setTimeout(() => setToastVisible(false), 2000)
    }, 2000)
  }

  useEffect(() => {
    function onFocus() { setSubs(getSubscriptions()) }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [])

  const { totalMonthly, trialsEnding, renewingSoon } = useMemo(() => {
    let total = 0, trials = 0, soon = 0
    for (const s of subs) {
      total += s.amount
      if (s.status === 'trial') trials++
      if (getDaysUntil(s.renewsAt) <= 7) soon++
    }
    return { totalMonthly: total, trialsEnding: trials, renewingSoon: soon }
  }, [subs])

  const annualTotal = totalMonthly * 12

  const displayed = useMemo(
    () => applySubFilters(subs, query, activeFilter, sortBy),
    [subs, query, activeFilter, sortBy]
  )

  const syncBtn = <SyncButton onClick={handleSync} syncing={syncing} />

  if (subs.length === 0) {
    return (
      <AppShell actions={syncBtn}>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 text-center px-6">
          <div
            className="flex items-center justify-center rounded-2xl"
            style={{ width: 72, height: 72, backgroundColor: '#EEEDFE' }}
          >
            <svg width="32" height="40" viewBox="0 0 32 40" fill="none">
              <path d="M2 0h28a2 2 0 0 1 2 2v36l-16-9-16 9V2a2 2 0 0 1 2-2z" fill="#534AB7" />
              <path d="M16 0l-5 6h10l-5-6z" fill="#EEEDFE" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-bold" style={{ color: '#26215C' }}>No subscriptions yet</p>
            <p className="text-sm text-gray-400 mt-1">Add your first one to start tracking</p>
          </div>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell actions={syncBtn}>
      <SyncToast visible={toastVisible} type={toastType} />
      <div className="flex flex-col gap-4 pt-1">

        {/* ── hero card ── */}
        <HeroCard
          totalMonthly={totalMonthly}
          annualTotal={annualTotal}
          trialsEnding={trialsEnding}
          renewingSoon={renewingSoon}
        />

        {/* ── subscription list ── */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2.5">
            Upcoming renewals
          </p>
          <div className="flex gap-2 mb-3">
            <SearchBar value={query} onChange={setQuery} />
            <FilterSortDropdown
              filter={activeFilter} onFilter={setActiveFilter}
              sort={sortBy} onSort={setSortBy}
            />
          </div>
          <div className="flex flex-col gap-2.5">
            {displayed.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">
                No subscriptions match your search.
              </p>
            ) : (
              displayed.map(sub => (
                <SubscriptionCard
                  key={sub.id}
                  sub={sub}
                  onClick={() => navigate('/detail', { state: { sub } })}
                />
              ))
            )}
          </div>
        </div>

      </div>
    </AppShell>
  )
}
