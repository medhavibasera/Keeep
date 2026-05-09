import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconArrowLeft, IconGift, IconCopy, IconCheck } from '@tabler/icons-react'

const REFERRAL_CODE = 'RAHUL-2026'

const HOW_IT_WORKS = [
  'Share your referral code with friends',
  'Friend signs up and adds their first subscription',
  'You both get $5 wallet credit instantly',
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

// ─── page ─────────────────────────────────────────────────────────────────────

export default function ReferPage() {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(REFERRAL_CODE).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
    <div className="w-full max-w-[420px] bg-white min-h-screen flex flex-col">
      <Topbar title="Refer & Earn" />

      <div className="flex flex-col gap-4 px-3.5 py-4 bg-gray-50 flex-1">

        {/* hero card */}
        <div
          className="rounded-2xl px-5 py-6 flex flex-col items-center text-center gap-3"
          style={{ backgroundColor: '#E1F5EE' }}
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: '#A7F3D0' }}
          >
            <IconGift size={28} color="#059669" strokeWidth={2} />
          </div>
          <div>
            <p className="text-xl font-bold" style={{ color: '#065F46' }}>Give $5, get $5</p>
            <p className="text-sm mt-1" style={{ color: '#047857' }}>
              Invite a friend to Keeep and you'll both earn $5 wallet credit when they add their first subscription.
            </p>
          </div>
        </div>

        {/* referral code */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2 px-1">
            Your referral code
          </p>
          <div
            className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-4"
            style={{ border: '1px solid #E5E7EB' }}
          >
            <span className="text-xl font-bold tracking-widest" style={{ color: '#26215C' }}>
              {REFERRAL_CODE}
            </span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition active:scale-95"
              style={
                copied
                  ? { backgroundColor: '#D1FAE5', color: '#059669' }
                  : { backgroundColor: '#EEEDFE', color: '#534AB7' }
              }
            >
              {copied ? (
                <>
                  <IconCheck size={13} strokeWidth={2.5} />
                  Copied ✓
                </>
              ) : (
                <>
                  <IconCopy size={13} strokeWidth={2} />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* how it works */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3 px-1">
            How it works
          </p>
          <div
            className="rounded-xl bg-white px-4 py-2"
            style={{ border: '1px solid #E5E7EB' }}
          >
            {HOW_IT_WORKS.map((step, i) => (
              <div
                key={i}
                className="flex items-start gap-3 py-3"
                style={{ borderBottom: i < HOW_IT_WORKS.length - 1 ? '1px solid #F9FAFB' : 'none' }}
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5"
                  style={{ backgroundColor: '#EEEDFE', color: '#534AB7' }}
                >
                  {i + 1}
                </div>
                <p className="text-sm text-gray-700 leading-snug">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* stats card */}
        <div
          className="flex rounded-xl bg-white overflow-hidden"
          style={{ border: '1px solid #E5E7EB' }}
        >
          <div className="flex-1 flex flex-col items-center py-4 border-r border-gray-100">
            <p className="text-2xl font-bold" style={{ color: '#26215C' }}>3</p>
            <p className="text-xs text-gray-400 mt-1">Friends invited</p>
          </div>
          <div className="flex-1 flex flex-col items-center py-4">
            <p className="text-2xl font-bold" style={{ color: '#059669' }}>$15.00</p>
            <p className="text-xs text-gray-400 mt-1">Total earned</p>
          </div>
        </div>

        {/* invite button */}
        <button
          className="w-full rounded-xl py-3.5 text-sm font-semibold text-white transition active:scale-[0.98]"
          style={{ backgroundColor: '#534AB7' }}
        >
          Invite friends
        </button>

      </div>
    </div>
    </div>
  )
}
