import { useNavigate } from 'react-router-dom'
import { IconArrowLeft, IconPlus } from '@tabler/icons-react'

// ─── data ─────────────────────────────────────────────────────────────────────

const BANKS = [
  { id: 1, name: 'HDFC Bank',           masked: '•••• 4821', badge: 'Primary', bg: '#DBEAFE', text: '#2563EB', initial: 'H' },
  { id: 2, name: 'State Bank of India', masked: '•••• 2234', badge: null,      bg: '#D1FAE5', text: '#059669', initial: 'S' },
  { id: 3, name: 'ICICI Bank',          masked: '•••• 9910', badge: null,      bg: '#FEF3C7', text: '#D97706', initial: 'I' },
]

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

function BankCard({ bank }) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-4 bg-white rounded-xl"
      style={{ border: '1px solid #E5E7EB' }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base font-bold"
        style={{ backgroundColor: bank.bg, color: bank.text }}
      >
        {bank.initial}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900">{bank.name}</p>
        <p className="text-xs text-gray-400 mt-0.5">{bank.masked}</p>
      </div>
      {bank.badge && (
        <span
          className="text-[10px] font-semibold px-2.5 py-1 rounded-full shrink-0"
          style={{ backgroundColor: '#D1FAE5', color: '#059669' }}
        >
          {bank.badge}
        </span>
      )}
    </div>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function BankPage() {
  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
    <div className="w-full max-w-[420px] bg-white min-h-screen flex flex-col">
      <Topbar title="Bank" />

      <div className="flex flex-col gap-5 px-3.5 py-4 bg-gray-50 flex-1">

        {/* bank cards */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2 px-1">
            Linked accounts
          </p>
          <div className="flex flex-col gap-2.5">
            {BANKS.map(bank => <BankCard key={bank.id} bank={bank} />)}
          </div>
        </div>

        {/* add account button */}
        <button
          className="w-full rounded-xl py-3.5 flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 transition hover:bg-gray-100 active:scale-[0.98]"
          style={{ border: '1.5px dashed #D1D5DB', backgroundColor: 'transparent' }}
        >
          <IconPlus size={16} strokeWidth={2.2} />
          Add new bank account
        </button>

        {/* UPI section */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2 px-1">
            UPI
          </p>
          <div
            className="flex items-center justify-between px-4 py-4 bg-white rounded-xl"
            style={{ border: '1px solid #E5E7EB' }}
          >
            <div>
              <p className="text-sm font-semibold text-gray-900">rahul@okhdfc</p>
              <p className="text-xs text-gray-400 mt-0.5">UPI ID</p>
            </div>
            <span
              className="text-[10px] font-semibold px-2.5 py-1 rounded-full"
              style={{ backgroundColor: '#D1FAE5', color: '#059669' }}
            >
              Active
            </span>
          </div>
        </div>

      </div>
    </div>
    </div>
  )
}
