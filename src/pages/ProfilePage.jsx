import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  IconArrowLeft,
  IconReceipt2,
  IconBuildingBank,
  IconGift,
  IconBell,
  IconSettings,
  IconLogout,
  IconChevronRight,
} from '@tabler/icons-react'
import { useAuth } from '../context/AuthContext'
import { getUser, getWallet, setWallet } from '../lib/storage'
import { supabase } from '../lib/supabaseClient'

// ─── helpers ─────────────────────────────────────────────────────────────────

function getInitials(name) {
  if (!name) return '?'
  return name
    .trim()
    .split(/\s+/)
    .map(w => w[0].toUpperCase())
    .slice(0, 2)
    .join('')
}

function fmtMoney(n) {
  return `$${n.toFixed(2)}`
}

const QUICK_AMOUNTS = [10, 25, 50, 100, 200, 500]

// ─── add money bottom sheet ───────────────────────────────────────────────────

function AddMoneySheet({ currentBalance, onClose, onConfirm }) {
  const [raw, setRaw] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const parsed = parseFloat(raw) || 0

  function handleQuick(amt) {
    setRaw(String(amt))
  }

  function handleConfirm() {
    if (parsed <= 0) return
    onConfirm(parsed)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
      <div
        className="w-full max-w-[420px] bg-white rounded-t-3xl px-5 pt-5 pb-8 flex flex-col gap-5"
        onClick={e => e.stopPropagation()}
      >
        {/* drag handle */}
        <div className="w-10 h-1 rounded-full bg-gray-200 self-center" />

        <div>
          <p className="text-base font-bold text-gray-900">Add to wallet</p>
          <p className="text-xs text-gray-400 mt-0.5">Current balance: {fmtMoney(currentBalance)}</p>
        </div>

        {/* amount input */}
        <div
          className="flex items-center gap-2 rounded-xl px-4 py-3.5 bg-white"
          style={{ border: '2px solid #534AB7' }}
        >
          <span className="text-lg font-semibold" style={{ color: '#534AB7' }}>$</span>
          <input
            ref={inputRef}
            type="number"
            min="0"
            placeholder="0.00"
            value={raw}
            onChange={e => setRaw(e.target.value)}
            className="flex-1 text-lg font-semibold text-gray-900 outline-none bg-transparent"
            style={{ MozAppearance: 'textfield' }}
          />
        </div>

        {/* quick chips */}
        <div className="grid grid-cols-3 gap-2">
          {QUICK_AMOUNTS.map(amt => (
            <button
              key={amt}
              onClick={() => handleQuick(amt)}
              className="rounded-xl py-2 text-sm font-semibold transition active:scale-95"
              style={
                parseFloat(raw) === amt
                  ? { backgroundColor: '#534AB7', color: '#fff' }
                  : { backgroundColor: '#F3F4F6', color: '#374151' }
              }
            >
              ${amt}
            </button>
          ))}
        </div>

        {/* confirm */}
        <button
          onClick={handleConfirm}
          disabled={parsed <= 0}
          className="w-full rounded-xl py-3.5 text-sm font-semibold text-white transition disabled:opacity-50"
          style={{ backgroundColor: '#534AB7' }}
        >
          {parsed > 0 ? `Add ${fmtMoney(parsed)} to wallet` : 'Add to wallet'}
        </button>
      </div>

      {/* tap outside to dismiss */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />
    </div>
  )
}

// ─── menu components ──────────────────────────────────────────────────────────

function MenuItem({ icon: Icon, iconBg, iconColor, label, labelColor, onClick, hideDivider }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3.5 transition hover:bg-gray-50 active:bg-gray-100"
      style={{ borderBottom: hideDivider ? 'none' : '1px solid #F3F4F6' }}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: iconBg }}
      >
        <Icon size={16} color={iconColor} strokeWidth={2} />
      </div>
      <span
        className="flex-1 text-sm font-medium text-left"
        style={{ color: labelColor ?? '#111827' }}
      >
        {label}
      </span>
      {!labelColor && <IconChevronRight size={16} color="#D1D5DB" strokeWidth={2} />}
    </button>
  )
}

function MenuSection({ title, children }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-2 px-1">
        {title}
      </p>
      <div className="rounded-2xl bg-white overflow-hidden" style={{ border: '1px solid #E5E7EB' }}>
        {children}
      </div>
    </div>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const storedName = getUser()
  const displayName = storedName || user?.user_metadata?.name || 'User'
  const email = user?.email ?? '—'
  const initials = getInitials(displayName)

  const [balance, setBalance] = useState(getWallet)
  const [showSheet, setShowSheet] = useState(false)

  function handleAddMoney(amount) {
    const next = balance + amount
    setWallet(next)
    setBalance(next)
    setShowSheet(false)
  }

  async function handleSignOut() {
    localStorage.removeItem('keeep_user')
    localStorage.removeItem('keeep_subscriptions')
    localStorage.removeItem('keeep_wallet')
    localStorage.removeItem('keeep_transactions')
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
    <div className="w-full max-w-[420px] bg-white min-h-screen flex flex-col">

      {/* ── purple header ── */}
      <div
        className="relative flex flex-col items-center pb-6 pt-7"
        style={{ backgroundColor: '#EEEDFE', padding: '28px 20px 24px' }}
      >
        {/* back button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-5 left-4 w-9 h-9 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}
          aria-label="Go back"
        >
          <IconArrowLeft size={18} color="#534AB7" strokeWidth={2.2} />
        </button>

        {/* avatar */}
        <div
          className="w-[72px] h-[72px] rounded-full flex items-center justify-center text-xl font-bold mb-3"
          style={{ backgroundColor: '#CECBF6', color: '#3C3489' }}
        >
          {initials}
        </div>

        <p style={{ fontSize: 18, fontWeight: 500, color: '#26215C' }}>{displayName}</p>
        <p className="mt-0.5" style={{ fontSize: 12, color: '#534AB7' }}>{email}</p>
      </div>

      {/* ── scrollable body ── */}
      <div className="flex flex-col gap-5 px-3.5 py-3.5 bg-gray-50 flex-1">

        {/* wallet banner */}
        <div
          className="rounded-2xl bg-white px-4 py-4 flex items-center gap-3"
          style={{ border: '1px solid #E5E7EB' }}
        >
          <div className="flex-1">
            <p className="text-[11px] text-gray-400 uppercase tracking-widest font-semibold">Wallet balance</p>
            <p className="text-2xl font-bold mt-0.5" style={{ color: '#26215C' }}>
              {fmtMoney(balance)}
            </p>
          </div>
          <button
            onClick={() => setShowSheet(true)}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white shrink-0 transition active:scale-95"
            style={{ backgroundColor: '#534AB7' }}
          >
            Add money
          </button>
        </div>

        {/* account section */}
        <MenuSection title="Account">
          <MenuItem
            icon={IconReceipt2}
            iconBg="#DBEAFE"
            iconColor="#2563EB"
            label="Orders"
            onClick={() => navigate('/orders')}
          />
          <MenuItem
            icon={IconBuildingBank}
            iconBg="#D1FAE5"
            iconColor="#059669"
            label="Bank"
            onClick={() => navigate('/bank')}
          />
          <MenuItem
            icon={IconGift}
            iconBg="#CCFBF1"
            iconColor="#0D9488"
            label="Refer & invite"
            onClick={() => navigate('/refer')}
            hideDivider
          />
        </MenuSection>

        {/* preferences section */}
        <MenuSection title="Preferences">
          <MenuItem
            icon={IconBell}
            iconBg="#FEF3C7"
            iconColor="#D97706"
            label="Notifications"
            onClick={() => {}}
          />
          <MenuItem
            icon={IconSettings}
            iconBg="#F3F4F6"
            iconColor="#6B7280"
            label="Settings"
            onClick={() => {}}
            hideDivider
          />
        </MenuSection>

        {/* sign out */}
        <div className="rounded-2xl bg-white overflow-hidden" style={{ border: '1px solid #E5E7EB' }}>
          <MenuItem
            icon={IconLogout}
            iconBg="#FEE2E2"
            iconColor="#DC2626"
            label="Sign out"
            labelColor="#DC2626"
            onClick={handleSignOut}
            hideDivider
          />
        </div>

      </div>

      {/* bottom sheet */}
      {showSheet && (
        <AddMoneySheet
          currentBalance={balance}
          onClose={() => setShowSheet(false)}
          onConfirm={handleAddMoney}
        />
      )}
    </div>
    </div>
  )
}
