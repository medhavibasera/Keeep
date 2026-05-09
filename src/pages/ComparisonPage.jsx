import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconArrowLeft, IconX, IconCheck } from '@tabler/icons-react'
import { brandFor } from '../lib/brand'
import { addSwitched } from '../lib/storage'

// ─── comparison data ──────────────────────────────────────────────────────────

const COMPARISONS = {
  'Netflix|Disney+ Basic': {
    currentPrice: 15.99,
    altPrice:      7.99,
    rows: [
      { label: 'Monthly price',     current: '$15.99',          alt: '$7.99',            better: 'alt'     },
      { label: 'Annual cost',       current: '$191.88',         alt: '$95.88',           better: 'alt'     },
      { label: 'Video quality',     current: '4K HDR',          alt: '4K HDR',           better: 'tie'     },
      { label: 'Offline downloads', current: 'Yes',             alt: 'Yes',              better: 'tie'     },
      { label: 'Screens',           current: '2 screens',       alt: '4 streams',        better: 'alt'     },
      { label: 'Free trial',        current: 'No',              alt: 'No',               better: 'tie'     },
      { label: 'Ads',               current: 'No ads',          alt: 'Has ads',          better: 'current' },
    ],
    verdict: 'Disney+ Basic matches Netflix on 4K quality at nearly half the price. If you mainly watch Marvel, Star Wars, or Pixar content, the savings are substantial.',
    savesPerMonth: 8,
    savesPerYear:  96,
  },
  'Spotify|Apple Music': {
    currentPrice: 10.99,
    altPrice:     10.99,
    rows: [
      { label: 'Monthly price',     current: '$10.99',          alt: '$10.99',           better: 'tie'     },
      { label: 'Annual cost',       current: '$131.88',         alt: '$131.88',          better: 'tie'     },
      { label: 'Audio quality',     current: '320 kbps',        alt: 'Lossless + Atmos', better: 'alt'     },
      { label: 'Offline downloads', current: 'Yes',             alt: 'Yes',              better: 'tie'     },
      { label: 'Devices',           current: 'Unlimited',       alt: 'Unlimited',        better: 'tie'     },
      { label: 'Free trial',        current: 'Free tier',       alt: '1 month free',     better: 'tie'     },
      { label: 'Ads',               current: 'No ads',          alt: 'No ads',           better: 'tie'     },
    ],
    verdict: 'Same price — but Apple Music delivers lossless audio and Dolby Atmos at no extra cost. A clear upgrade if audio fidelity matters to you.',
    savesPerMonth: 0,
    savesPerYear:  0,
  },
  'Notion Pro|Obsidian': {
    currentPrice: 16.00,
    altPrice:      0,
    rows: [
      { label: 'Monthly price',     current: '$16.00',          alt: 'Free',             better: 'alt'     },
      { label: 'Annual cost',       current: '$192.00',         alt: '$0',               better: 'alt'     },
      { label: 'Cloud sync',        current: 'Built-in',        alt: 'Plugin / iCloud',  better: 'current' },
      { label: 'Offline access',    current: 'Limited',         alt: 'Always',           better: 'alt'     },
      { label: 'Collaboration',     current: 'Full',            alt: 'Limited',          better: 'current' },
      { label: 'Free plan',         current: 'Free tier',       alt: 'Free forever',     better: 'alt'     },
      { label: 'Ads',               current: 'No ads',          alt: 'No ads',           better: 'tie'     },
    ],
    verdict: 'Obsidian is completely free and never locks your notes behind a subscription. For solo note-takers, switching saves $192/year with no meaningful trade-off.',
    savesPerMonth: 16,
    savesPerYear:  192,
  },
}

// ─── components ───────────────────────────────────────────────────────────────

function ServiceCard({ name, price, planLabel }) {
  const { bg, text, si } = brandFor(name)
  const priceLabel = price === 0 ? 'Free' : `$${price.toFixed(2)}`

  return (
    <div
      className="flex-1 rounded-2xl p-3.5 flex flex-col items-center gap-2 text-center bg-white"
      style={{ border: '1px solid #E5E7EB' }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: bg }}
      >
        {si
          ? <svg viewBox="0 0 24 24" width={22} height={22} style={{ fill: text }}><path d={si.path} /></svg>
          : <span className="text-xl font-bold" style={{ color: text }}>{name[0]}</span>
        }
      </div>
      <p className="text-sm font-semibold text-gray-900 leading-tight w-full">{name}</p>
      <p>
        <span className="text-xl font-bold" style={{ color: '#26215C' }}>{priceLabel}</span>
        {price > 0 && <span className="text-xs text-gray-400">/mo</span>}
      </p>
      <span
        className="text-[10px] font-semibold px-2.5 py-1 rounded-full"
        style={{ backgroundColor: '#EEEDFE', color: '#534AB7' }}
      >
        {planLabel}
      </span>
    </div>
  )
}

function CompRow({ label, current: cv, alt: av, better, isLast }) {
  const cGreen = better === 'current'
  const aGreen = better === 'alt'

  return (
    <div
      className="flex items-center gap-2 py-3"
      style={{ borderBottom: isLast ? 'none' : '1px solid #F9FAFB' }}
    >
      <span className="text-xs text-gray-400 flex-1 min-w-0">{label}</span>
      <span
        className="text-xs font-medium text-center rounded-lg px-2 py-1"
        style={{
          width: '30%',
          color:           cGreen ? '#3B6D11' : '#374151',
          backgroundColor: cGreen ? '#EAF3DE' : 'transparent',
        }}
      >
        {cv}
      </span>
      <span
        className="text-xs font-medium text-center rounded-lg px-2 py-1"
        style={{
          width: '30%',
          color:           aGreen ? '#3B6D11' : '#374151',
          backgroundColor: aGreen ? '#EAF3DE' : 'transparent',
        }}
      >
        {av}
      </span>
    </div>
  )
}

function VerdictCard({ altName, verdict, savesPerMonth, savesPerYear, onSwitch }) {
  return (
    <div className="rounded-2xl p-4" style={{ backgroundColor: '#EEEDFE' }}>
      <p
        className="text-[11px] font-semibold uppercase tracking-wider mb-2"
        style={{ color: '#534AB7' }}
      >
        Our verdict
      </p>
      <p className="text-sm leading-snug mb-3" style={{ color: '#26215C' }}>
        {verdict}
      </p>

      {savesPerMonth > 0 && (
        <div className="flex gap-2 mb-4">
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: '#D1FAE5', color: '#059669' }}
          >
            Save ${savesPerMonth}/mo
          </span>
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: '#D1FAE5', color: '#059669' }}
          >
            ${savesPerYear}/yr saved
          </span>
        </div>
      )}

      <button
        onClick={onSwitch}
        className="w-full rounded-xl py-3 text-sm font-semibold text-white mb-2.5 transition active:scale-[0.98]"
        style={{ backgroundColor: '#534AB7' }}
      >
        Switch to {altName}
      </button>
    </div>
  )
}

function SuccessPopup({ altName, savesPerMonth, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-6"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
    >
      <div className="w-full max-w-[360px] bg-white rounded-3xl p-6 flex flex-col items-center text-center relative">
        {/* close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center bg-gray-100 transition active:scale-90"
          aria-label="Close"
        >
          <IconX size={15} color="#6B7280" strokeWidth={2.2} />
        </button>

        {/* check circle */}
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
          style={{ backgroundColor: '#D1FAE5' }}
        >
          <IconCheck size={32} color="#059669" strokeWidth={2.5} />
        </div>

        <p className="text-lg font-bold text-gray-900 mb-1">You're switching!</p>
        <p className="text-sm text-gray-500 leading-snug mb-5">
          Great choice. We'll help you set up{' '}
          <span className="font-semibold text-gray-800">{altName}</span> and cancel your current plan.
        </p>

        {savesPerMonth > 0 && (
          <div
            className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold mb-5"
            style={{ backgroundColor: '#D1FAE5', color: '#059669' }}
          >
            <IconCheck size={14} strokeWidth={2.5} />
            Saving ${savesPerMonth}/mo
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full rounded-xl py-3 text-sm font-semibold text-white transition active:scale-[0.98]"
          style={{ backgroundColor: '#534AB7' }}
        >
          Done
        </button>
      </div>
    </div>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function ComparisonPage() {
  const { state } = useLocation()
  const navigate  = useNavigate()
  const current     = state?.current
  const alternative = state?.alternative
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    if (!current || !alternative) navigate(-1, { replace: true })
  }, [])

  if (!current || !alternative) return null

  const key  = `${current.name}|${alternative.name}`
  const data = COMPARISONS[key]

  const currentShort = current.name.split(' ')[0]
  const altShort     = alternative.name.split(' ')[0]

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center">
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
          <span className="text-base font-semibold text-gray-900">Compare plans</span>
        </div>

        {/* scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-4 px-3.5 py-4">

            {/* two service cards + VS badge */}
            <div className="flex items-stretch gap-3">
              <ServiceCard
                name={current.name}
                price={data?.currentPrice ?? 0}
                planLabel="Your plan"
              />
              <div className="flex items-center justify-center shrink-0">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: '#F3F4F6' }}
                >
                  <span className="text-[11px] font-bold text-gray-400">VS</span>
                </div>
              </div>
              <ServiceCard
                name={alternative.name}
                price={data?.altPrice ?? alternative.price}
                planLabel="Alternative"
              />
            </div>

            {/* comparison table */}
            {data ? (
              <div className="rounded-xl bg-white px-4" style={{ border: '1px solid #E5E7EB' }}>
                <div className="flex items-center gap-2 pt-3.5 pb-2.5 border-b border-gray-100">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 flex-1">
                    Criteria
                  </span>
                  <span
                    className="text-[10px] font-semibold text-gray-600 text-center truncate"
                    style={{ width: '30%' }}
                  >
                    {currentShort}
                  </span>
                  <span
                    className="text-[10px] font-semibold text-gray-600 text-center truncate"
                    style={{ width: '30%' }}
                  >
                    {altShort}
                  </span>
                </div>
                {data.rows.map((row, i) => (
                  <CompRow
                    key={i}
                    {...row}
                    isLast={i === data.rows.length - 1}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">
                No comparison data available for this pair.
              </p>
            )}

            {/* verdict */}
            {data && (
              <VerdictCard
                altName={alternative.name}
                verdict={data.verdict}
                savesPerMonth={data.savesPerMonth}
                savesPerYear={data.savesPerYear}
                onSwitch={() => { addSwitched(alternative.name); setShowSuccess(true) }}
              />
            )}

          </div>
        </div>
      </div>

      {showSuccess && (
        <SuccessPopup
          altName={alternative.name}
          savesPerMonth={data?.savesPerMonth ?? 0}
          onClose={() => navigate('/discover')}
        />
      )}
    </div>
  )
}
