import { useState, useEffect, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconCheck, IconRobot, IconArrowLeft } from '@tabler/icons-react'
import AppShell from '../components/AppShell'
import { getSubscriptions, setSubscriptions } from '../lib/storage'
import { brandFor } from '../lib/brand'
import { SearchBar, FilterSortDropdown, applySubFilters } from '../components/SubFilters'

// ─── helpers ─────────────────────────────────────────────────────────────────

function fmtMoney(n) {
  return `$${n.toFixed(2)}`
}

function fmtDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// progress bar % per completed step count (index = doneCount)
const PROGRESS_PCT = [0, 25, 60, 88, 100]

const STEPS = [
  {
    label: 'Subscription identified',
    subActive: 'Found in your account',
    subDone:   'Found in your account',
  },
  {
    label: 'Locating account settings',
    subActive: 'Scanning provider portal…',
    subDone:   'Settings page located',
  },
  {
    label: 'Sending cancellation request',
    subActive: 'Submitting to provider…',
    subDone:   'Request sent successfully',
  },
  {
    label: 'Confirming with provider',
    subActive: 'Awaiting confirmation…',
    subDone:   null, // filled per-service below
  },
]

const PROVIDER_CONFIRMS = {
  'Netflix':         'Netflix servers confirmed · Access ends this period',
  'Adobe CC':        'Adobe confirmed · No future charges will apply',
  'Spotify':         'Spotify confirmed · Streaming continues until period end',
  'Notion Pro':      'Notion confirmed · Workspace reverts to free plan',
  'YouTube Premium': 'Google confirmed · Premium ends after current period',
}

function providerConfirm(name) {
  return PROVIDER_CONFIRMS[name] ?? `${name} confirmed the cancellation`
}

// ─── subscription list card ───────────────────────────────────────────────────

function SubCard({ sub, onClick }) {
  const { bg, text, label, si } = brandFor(sub.name)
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
        {si
          ? <svg viewBox="0 0 24 24" width={20} height={20} style={{ fill: text }}><path d={si.path} /></svg>
          : <span className="text-base font-bold" style={{ color: text }}>{sub.name[0]}</span>
        }
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">{sub.name}</p>
        <p className="text-xs text-gray-400 mt-0.5">{label} · {sub.cycle}</p>
      </div>
      <div className="flex flex-col items-end gap-0.5 shrink-0">
        <span className="text-sm font-bold" style={{ color: '#26215C' }}>{fmtMoney(sub.amount)}</span>
        <span className="text-[10px] text-gray-400">{fmtDate(sub.renewsAt)}</span>
      </div>
    </button>
  )
}

// ─── confirm bottom sheet ─────────────────────────────────────────────────────

function ConfirmSheet({ sub, onKeep, onAutoCancel }) {
  const { bg, text, si } = brandFor(sub.name)
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end items-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
    >
      <div
        className="w-full max-w-[420px] bg-white rounded-t-3xl px-5 pt-4 pb-8 flex flex-col gap-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-gray-200 self-center" />

        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: bg }}
          >
            {si
              ? <svg viewBox="0 0 24 24" width={20} height={20} style={{ fill: text }}><path d={si.path} /></svg>
              : <span className="text-base font-bold" style={{ color: text }}>{sub.name[0]}</span>
            }
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{sub.name}</p>
            <p className="text-xs text-gray-400">
              {fmtMoney(sub.amount)}/mo · renews {fmtDate(sub.renewsAt)}
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-500 leading-snug">
          Our AI will automatically locate and complete the cancellation on your behalf — no forms, no hold music.
        </p>

        <button
          onClick={onAutoCancel}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold text-white transition active:scale-[0.98]"
          style={{ backgroundColor: '#534AB7' }}
        >
          <IconRobot size={16} strokeWidth={2} />
          Auto-cancel
        </button>

        <button
          onClick={onKeep}
          className="w-full rounded-xl py-3 text-sm font-semibold text-gray-600 border border-gray-200 transition hover:bg-gray-50 active:scale-[0.98]"
        >
          Keep it
        </button>
      </div>

      <div className="absolute inset-0 -z-10" onClick={onKeep} />
    </div>
  )
}

// ─── step row ─────────────────────────────────────────────────────────────────

function StepRow({ step, index, doneCount, confirmMsg, isLast }) {
  const isDone   = doneCount > index
  const isActive = !isDone && doneCount === index

  const subtext = isDone
    ? (index === 3 ? confirmMsg : step.subDone)
    : isActive
      ? step.subActive
      : null

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-6 h-6 flex items-center justify-center shrink-0">
          {isDone ? (
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{ backgroundColor: '#059669' }}
            >
              <IconCheck size={12} strokeWidth={3} color="white" />
            </div>
          ) : isActive ? (
            <div
              className="w-5 h-5 rounded-full border-2 animate-spin"
              style={{ borderColor: '#E5E7EB', borderTopColor: '#534AB7' }}
            />
          ) : (
            <div className="w-5 h-5 rounded-full border-2" style={{ borderColor: '#D1D5DB' }} />
          )}
        </div>
        {!isLast && (
          <div
            className="w-px mt-1 flex-1 min-h-[28px] transition-colors duration-500"
            style={{ backgroundColor: isDone ? '#059669' : '#E5E7EB' }}
          />
        )}
      </div>

      <div className="pb-5">
        <p
          className="text-sm font-semibold"
          style={{ color: isDone ? '#059669' : isActive ? '#534AB7' : '#9CA3AF' }}
        >
          {step.label}
        </p>
        {subtext && (
          <p className="text-xs text-gray-400 mt-0.5">{subtext}</p>
        )}
      </div>
    </div>
  )
}

// ─── progress screen ──────────────────────────────────────────────────────────

function ProgressScreen({ sub, doneCount, onBack }) {
  const { bg, text, si } = brandFor(sub.name)
  const pct        = PROGRESS_PCT[doneCount] ?? 0
  const confirmMsg = providerConfirm(sub.name)

  return (
    <div className="flex flex-col gap-4 pt-1">
      {/* back / keep-it escape hatch */}
      <button
        onClick={onBack}
        className="self-start flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-gray-600 transition"
      >
        <IconArrowLeft size={13} strokeWidth={2.2} />
        Keep it — back to subscriptions
      </button>
      {/* service header */}
      <div
        className="flex items-center gap-3 rounded-xl bg-white px-4 py-3.5"
        style={{ border: '1px solid #E5E7EB' }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: bg }}
        >
          {si
            ? <svg viewBox="0 0 24 24" width={20} height={20} style={{ fill: text }}><path d={si.path} /></svg>
            : <span className="text-base font-bold" style={{ color: text }}>{sub.name[0]}</span>
          }
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">{sub.name}</p>
          <p className="text-xs text-gray-400">{fmtMoney(sub.amount)}/mo</p>
        </div>
        <span
          className="text-[10px] font-semibold px-2.5 py-1 rounded-full shrink-0"
          style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}
        >
          Cancelling…
        </span>
      </div>

      {/* progress bar */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Progress</p>
          <p className="text-xs font-bold" style={{ color: '#534AB7' }}>{pct}%</p>
        </div>
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${pct}%`, backgroundColor: '#534AB7' }}
          />
        </div>
      </div>

      {/* steps */}
      <div
        className="rounded-xl bg-white px-4 pt-4 pb-2"
        style={{ border: '1px solid #E5E7EB' }}
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">
          Cancellation steps
        </p>
        {STEPS.map((step, i) => (
          <StepRow
            key={i}
            step={step}
            index={i}
            doneCount={doneCount}
            confirmMsg={confirmMsg}
            isLast={i === STEPS.length - 1}
          />
        ))}
      </div>
    </div>
  )
}

// ─── success screen ───────────────────────────────────────────────────────────

function SuccessScreen({ sub, onBack }) {
  const { bg, text, si } = brandFor(sub.name)
  return (
    <div className="flex flex-col items-center gap-5 pt-8 px-2">
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center"
        style={{ backgroundColor: '#D1FAE5' }}
      >
        <IconCheck size={40} strokeWidth={2.5} color="#059669" />
      </div>

      <div className="text-center">
        <p className="text-xl font-bold text-gray-900">Cancelled successfully</p>
        <div className="flex items-center gap-2 justify-center mt-2">
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: bg }}
          >
            {si
              ? <svg viewBox="0 0 24 24" width={13} height={13} style={{ fill: text }}><path d={si.path} /></svg>
              : <span className="text-[10px] font-bold" style={{ color: text }}>{sub.name[0]}</span>
            }
          </div>
          <p className="text-sm font-medium text-gray-600">{sub.name}</p>
        </div>
      </div>

      {/* savings pill */}
      <div
        className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold"
        style={{ backgroundColor: '#D1FAE5', color: '#059669' }}
      >
        <IconCheck size={14} strokeWidth={2.5} />
        {fmtMoney(sub.amount)}/mo saved
      </div>

      {/* email notice */}
      <div
        className="w-full rounded-xl px-4 py-4"
        style={{ backgroundColor: '#F8F7FF', border: '1px solid #DDD9FB' }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-1.5"
          style={{ color: '#534AB7' }}
        >
          Confirmation sent
        </p>
        <p className="text-sm text-gray-600 leading-snug">
          A cancellation confirmation has been sent to your email. Keep it for your records in case{' '}
          <span className="font-semibold text-gray-800">{sub.name}</span> charges you again.
        </p>
      </div>

      <button
        onClick={onBack}
        className="w-full rounded-xl py-3.5 text-sm font-semibold border border-gray-200 text-gray-600 transition hover:bg-gray-50 active:scale-[0.98]"
      >
        Back to subscriptions
      </button>
    </div>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function CancelPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const subs     = useMemo(() => getSubscriptions(), [])

  const [sheetSub,      setSheetSub]      = useState(null)
  const [activeSub,     setActiveSub]     = useState(null)
  const [view,          setView]          = useState('list')
  const [doneCount,     setDoneCount]     = useState(0)
  const [query,        setQuery]        = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [sortBy,       setSortBy]       = useState('renewal')

  const displayed = useMemo(
    () => applySubFilters(subs, query, activeFilter, sortBy),
    [subs, query, activeFilter, sortBy]
  )

  // Consume the incoming sub once, then immediately clear history state so
  // navigating away and back never re-opens the sheet.
  useEffect(() => {
    const incoming = location.state?.sub
    if (incoming) {
      setSheetSub(incoming)
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [])

  // On unmount, wipe any stale history state so a fresh mount starts clean.
  useEffect(() => {
    return () => {
      window.history.replaceState({}, '')
    }
  }, [])

  // advance steps: 1→2 after 1.2s, 2→3 after 1.2s, 3→4 after 1.4s
  useEffect(() => {
    if (doneCount === 0 || doneCount >= 4) return
    const delay = doneCount === 3 ? 1400 : 1200
    const t = setTimeout(() => setDoneCount(d => d + 1), delay)
    return () => clearTimeout(t)
  }, [doneCount])

  // all steps done → remove subscription from storage, then show success
  useEffect(() => {
    if (doneCount < 4) return
    const t = setTimeout(() => {
      if (activeSub) {
        const updated = getSubscriptions().filter(s => s.id !== activeSub.id)
        setSubscriptions(updated)
      }
      setView('success')
    }, 600)
    return () => clearTimeout(t)
  }, [doneCount])

  function handleAutoCancel() {
    setActiveSub(sheetSub)
    setSheetSub(null)
    setDoneCount(1) // step 1 is instant green
    setView('progress')
  }

  function handleReset() {
    setSheetSub(null)
    setActiveSub(null)
    setDoneCount(0)
    setView('list')
    navigate('/')
  }

  return (
    <AppShell title="Cancel" subtitle="Manage your subscriptions">
      {view === 'success' ? (
        <SuccessScreen sub={activeSub} onBack={handleReset} />
      ) : view === 'progress' ? (
        <ProgressScreen sub={activeSub} doneCount={doneCount} onBack={handleReset} />
      ) : (
        <div className="flex flex-col gap-3 pt-1">
          <div className="flex gap-2">
            <SearchBar value={query} onChange={setQuery} />
            <FilterSortDropdown
              filter={activeFilter} onFilter={setActiveFilter}
              sort={sortBy} onSort={setSortBy}
            />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mt-1">
            Select a subscription to cancel
          </p>
          {displayed.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              No subscriptions match your search.
            </p>
          ) : (
            displayed.map(sub => (
              <SubCard key={sub.id} sub={sub} onClick={() => setSheetSub(sub)} />
            ))
          )}
        </div>
      )}

      {sheetSub && (
        <ConfirmSheet
          sub={sheetSub}
          onKeep={() => { setSheetSub(null); navigate('/') }}
          onAutoCancel={handleAutoCancel}
        />
      )}
    </AppShell>
  )
}
