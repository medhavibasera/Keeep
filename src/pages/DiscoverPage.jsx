import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { IconSearch, IconCheck, IconX } from '@tabler/icons-react'
import AppShell from '../components/AppShell'
import { brandFor } from '../lib/brand'
import { getSwitched } from '../lib/storage'

// ─── data ─────────────────────────────────────────────────────────────────────

const ALTERNATIVES = [
  {
    id: 1,
    name: 'Disney+ Basic',
    vs: 'Netflix',
    category: 'Streaming',
    price: 7.99,
    save: 8,
    badge: 'Best pick',
    featured: true,
    pros: ['4K included', 'Disney / Marvel / Star Wars library'],
    cons: ['Has ads on Basic plan'],
  },
  {
    id: 2,
    name: 'Apple Music',
    vs: 'Spotify',
    category: 'Music',
    price: 10.99,
    save: 0,
    badge: null,
    featured: false,
    pros: ['Lossless + Dolby Atmos audio', '100M+ songs'],
    cons: ['No free tier'],
  },
  {
    id: 3,
    name: 'Obsidian',
    vs: 'Notion Pro',
    category: 'Productivity',
    price: 0,
    save: 16,
    badge: null,
    featured: false,
    pros: ['Local-first, offline always', 'Plugin ecosystem'],
    cons: ['Steeper learning curve'],
  },
]

const FILTERS = ['All', 'Streaming', 'Music', 'Productivity']

// ─── sub-components ───────────────────────────────────────────────────────────

function SearchBar() {
  return (
    <div
      className="flex items-center gap-2.5 rounded-xl px-3.5 py-3 bg-white"
      style={{ border: '1px solid #E5E7EB' }}
    >
      <IconSearch size={16} color="#9CA3AF" strokeWidth={2} />
      <span className="text-sm text-gray-400">Search alternatives…</span>
    </div>
  )
}

function FilterChips({ active, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
      {FILTERS.map(f => {
        const isActive = f === active
        return (
          <button
            key={f}
            onClick={() => onChange(f)}
            className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition"
            style={
              isActive
                ? { backgroundColor: '#534AB7', color: '#fff' }
                : { backgroundColor: 'white', color: '#6B7280', border: '1px solid #E5E7EB' }
            }
          >
            {f}
          </button>
        )
      })}
    </div>
  )
}

function AlternativeCard({ alt, onCompare, isSwitched }) {
  const { bg, text, si } = brandFor(alt.name)
  const priceLabel = alt.price === 0 ? 'Free' : `$${alt.price.toFixed(2)}/mo`
  const saveLabel  = alt.save === 0 ? 'Same price' : `Save $${alt.save}/mo`
  const saveColor  = alt.save > 0 ? '#059669' : '#6B7280'

  return (
    <div
      className="rounded-2xl bg-white p-4 flex flex-col gap-3 relative"
      style={{
        border: alt.featured ? '2px solid #534AB7' : '1px solid #E5E7EB',
        opacity: isSwitched ? 0.5 : 1,
        filter: isSwitched ? 'grayscale(30%)' : 'none',
        transition: 'opacity 0.3s, filter 0.3s',
      }}
    >
      {isSwitched && (
        <span
          className="absolute top-3 right-3 text-[10px] font-semibold px-2.5 py-1 rounded-full"
          style={{ backgroundColor: '#D1FAE5', color: '#059669' }}
        >
          Switched ✓
        </span>
      )}
      {/* header row */}
      <div className="flex items-start gap-3">
        {/* brand logo */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: bg }}
        >
          {si
            ? <svg viewBox="0 0 24 24" width={22} height={22} style={{ fill: text }}><path d={si.path} /></svg>
            : <span className="text-base font-bold" style={{ color: text }}>{alt.name[0]}</span>
          }
        </div>

        {/* name + vs pill */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-gray-900">{alt.name}</span>
            {alt.badge && (
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: '#D1FAE5', color: '#059669' }}
              >
                {alt.badge}
              </span>
            )}
          </div>
          <span
            className="text-[11px] font-semibold px-2 py-0.5 rounded-full mt-1 inline-block"
            style={{ backgroundColor: '#EEEDFE', color: '#534AB7' }}
          >
            vs {alt.vs}
          </span>
        </div>

        {/* price */}
        <div className="flex flex-col items-end shrink-0">
          <span className="text-lg font-bold" style={{ color: '#26215C' }}>{priceLabel}</span>
          <span className="text-xs font-semibold" style={{ color: saveColor }}>{saveLabel}</span>
        </div>
      </div>

      {/* divider */}
      <div className="border-t border-gray-50" />

      {/* pros + cons */}
      <div className="flex flex-col gap-1.5">
        {alt.pros.map((p, i) => (
          <div key={i} className="flex items-start gap-2">
            <IconCheck size={14} color="#059669" strokeWidth={2.5} className="mt-0.5 shrink-0" />
            <span className="text-xs text-gray-600">{p}</span>
          </div>
        ))}
        {alt.cons.map((c, i) => (
          <div key={i} className="flex items-start gap-2">
            <IconX size={14} color="#DC2626" strokeWidth={2.5} className="mt-0.5 shrink-0" />
            <span className="text-xs text-gray-600">{c}</span>
          </div>
        ))}
      </div>

      {/* CTA */}
      <button
        onClick={onCompare}
        className="w-full rounded-xl py-2.5 text-xs font-semibold border border-gray-200 text-gray-600 transition hover:bg-gray-50 active:scale-[0.98]"
      >
        Compare in detail
      </button>
    </div>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function DiscoverPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [activeFilter, setActiveFilter] = useState('All')
  const [switched, setSwitched] = useState(() => getSwitched())

  useEffect(() => {
    setSwitched(getSwitched())
  }, [location])

  const visible =
    activeFilter === 'All'
      ? ALTERNATIVES
      : ALTERNATIVES.filter(a => a.category === activeFilter)

  return (
    <AppShell title="Discover" subtitle="Better alternatives to what you pay for">
      <div className="flex flex-col gap-4 pt-1">
        <SearchBar />
        <FilterChips active={activeFilter} onChange={setActiveFilter} />

        <div className="flex flex-col gap-3">
          {visible.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-10">No alternatives in this category yet.</p>
          ) : (
            visible.map(alt => (
              <AlternativeCard
                key={alt.id}
                alt={alt}
                isSwitched={switched.includes(alt.name)}
                onCompare={() => navigate('/compare', {
                  state: {
                    current:     { name: alt.vs },
                    alternative: { name: alt.name, price: alt.price },
                  },
                })}
              />
            ))
          )}
        </div>
      </div>
    </AppShell>
  )
}
