import { useState } from 'react'
import { IconSearch, IconX, IconAdjustmentsHorizontal, IconCheck } from '@tabler/icons-react'

const FILTERS = ['All', 'Active', 'Soon', 'Trial', 'Paused']

const SORT_OPTIONS = [
  { value: 'renewal',    label: 'Renewal date' },
  { value: 'price-desc', label: 'Price (high to low)' },
  { value: 'price-asc',  label: 'Price (low to high)' },
  { value: 'alpha',      label: 'Alphabetical (A-Z)' },
]

function getDaysUntil(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.ceil((new Date(dateStr) - today) / 86400000)
}

function getTag(sub) {
  if (sub.status === 'trial')  return 'Trial'
  if (sub.status === 'paused') return 'Paused'
  if (getDaysUntil(sub.renewsAt) <= 7) return 'Soon'
  return 'Active'
}

export function applySubFilters(subs, query, filter, sortBy) {
  let result = subs

  if (query.trim()) {
    const q = query.toLowerCase()
    result = result.filter(s => s.name.toLowerCase().includes(q))
  }

  if (filter !== 'All') {
    result = result.filter(s => getTag(s) === filter)
  }

  return [...result].sort((a, b) => {
    switch (sortBy) {
      case 'price-desc': return b.amount - a.amount
      case 'price-asc':  return a.amount - b.amount
      case 'alpha':      return a.name.localeCompare(b.name)
      default:           return new Date(a.renewsAt) - new Date(b.renewsAt)
    }
  })
}

export function SearchBar({ value, onChange }) {
  return (
    <div
      className="flex items-center gap-2.5 rounded-xl px-3.5 py-3 bg-white flex-1"
      style={{ border: '1px solid #E5E7EB' }}
    >
      <IconSearch size={16} color="#9CA3AF" strokeWidth={2} />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Search subscriptions..."
        className="flex-1 text-sm bg-transparent outline-none text-gray-700 placeholder-gray-400"
      />
      {value && (
        <button onClick={() => onChange('')} className="shrink-0">
          <IconX size={14} color="#9CA3AF" strokeWidth={2} />
        </button>
      )}
    </div>
  )
}

export function FilterSortDropdown({ filter, onFilter, sort, onSort }) {
  const [open, setOpen] = useState(false)
  const isDefault = filter === 'All' && sort === 'renewal'

  return (
    <div className="relative shrink-0">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-center rounded-xl px-3 py-3 bg-white transition active:scale-95"
        style={{
          border: `1px solid ${isDefault ? '#E5E7EB' : '#534AB7'}`,
          color: isDefault ? '#9CA3AF' : '#534AB7',
        }}
        aria-label="Filter and sort"
      >
        <IconAdjustmentsHorizontal size={18} strokeWidth={2} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 top-full mt-2 z-20 bg-white rounded-2xl w-52"
            style={{ border: '1px solid #E5E7EB', boxShadow: '0 8px 24px rgba(0,0,0,0.09)' }}
          >
            <div className="px-4 pt-4 pb-2">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1.5">
                Filter
              </p>
              {FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => { onFilter(f); setOpen(false) }}
                  className="w-full flex items-center justify-between py-2 text-left"
                >
                  <span className="text-sm font-medium" style={{ color: f === filter ? '#534AB7' : '#374151' }}>
                    {f}
                  </span>
                  {f === filter && <IconCheck size={13} color="#534AB7" strokeWidth={2.5} />}
                </button>
              ))}
            </div>

            <div style={{ height: 1, backgroundColor: '#F3F4F6', margin: '0 16px' }} />

            <div className="px-4 pt-2 pb-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1.5 mt-1">
                Sort by
              </p>
              {SORT_OPTIONS.map(o => (
                <button
                  key={o.value}
                  onClick={() => { onSort(o.value); setOpen(false) }}
                  className="w-full flex items-center justify-between py-2 text-left"
                >
                  <span className="text-sm font-medium" style={{ color: o.value === sort ? '#534AB7' : '#374151' }}>
                    {o.label}
                  </span>
                  {o.value === sort && <IconCheck size={13} color="#534AB7" strokeWidth={2.5} />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
