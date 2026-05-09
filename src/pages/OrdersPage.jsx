import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconArrowLeft } from '@tabler/icons-react'
import { getTransactions } from '../lib/storage'
import { brandFor } from '../lib/brand'

function fmtDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function groupByMonth(txs) {
  const map = new Map()
  for (const tx of txs) {
    const label = new Date(tx.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    if (!map.has(label)) map.set(label, [])
    map.get(label).push(tx)
  }
  return [...map.entries()]
}

// ─── components ───────────────────────────────────────────────────────────────

function Topbar({ title }) {
  const navigate = useNavigate()
  return (
    <div className="flex items-center gap-3 px-4 py-4 bg-white border-b border-gray-100 shrink-0">
      <button
        onClick={() => navigate(-1)}
        className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-100 transition active:scale-95"
        aria-label="Back"
      >
        <IconArrowLeft size={17} color="#374151" strokeWidth={2.2} />
      </button>
      <span className="text-base font-semibold text-gray-900">{title}</span>
    </div>
  )
}

function TxRow({ tx, isLast }) {
  const lookupName = tx.type === 'topup' ? 'Wallet top-up' : tx.name
  const { bg, text, si } = brandFor(lookupName)
  const isCredit = tx.amount > 0
  const amtStr = isCredit
    ? `+$${tx.amount.toFixed(2)}`
    : `-$${Math.abs(tx.amount).toFixed(2)}`
  const note = tx.type === 'topup' ? 'Wallet top-up' : 'Subscription'

  return (
    <div
      className="flex items-center gap-3 px-4 py-3.5"
      style={{ borderBottom: isLast ? 'none' : '1px solid #F9FAFB' }}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: bg }}
      >
        {si
          ? <svg viewBox="0 0 24 24" width={18} height={18} style={{ fill: text }}><path d={si.path} /></svg>
          : <span className="text-sm font-bold" style={{ color: text }}>{tx.name[0]}</span>
        }
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{tx.name}</p>
        <p className="text-xs text-gray-400 mt-0.5">{fmtDate(tx.date)} · {note}</p>
      </div>
      <span className="text-sm font-bold shrink-0" style={{ color: isCredit ? '#059669' : '#DC2626' }}>
        {amtStr}
      </span>
    </div>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function OrdersPage() {
  const transactions = useMemo(() => getTransactions(), [])
  const groups = useMemo(() => groupByMonth(transactions), [transactions])

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
    <div className="w-full max-w-[420px] bg-white min-h-screen flex flex-col">
      <Topbar title="Orders" />

      <div className="flex flex-col gap-5 px-3.5 py-4 bg-gray-50 flex-1">
        {groups.map(([month, txs]) => (
          <div key={month}>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2 px-1">
              {month}
            </p>
            <div className="rounded-xl bg-white overflow-hidden" style={{ border: '1px solid #E5E7EB' }}>
              {txs.map((tx, i) => (
                <TxRow key={tx.id} tx={tx} isLast={i === txs.length - 1} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
    </div>
  )
}
