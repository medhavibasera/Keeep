const KEYS = {
  subscriptions: 'keeep_subscriptions',
  wallet: 'keeep_wallet',
  transactions: 'keeep_transactions',
  user: 'keeep_user',
}

const MOCK_SUBSCRIPTIONS = [
  { id: '1', name: 'Netflix', amount: 15.99, cycle: 'monthly', status: 'active', renewsAt: '2026-05-14' },
  { id: '2', name: 'Adobe CC', amount: 54.99, cycle: 'monthly', status: 'trial', renewsAt: '2026-05-10' },
  { id: '3', name: 'Spotify', amount: 10.99, cycle: 'monthly', status: 'active', renewsAt: '2026-05-22' },
  { id: '4', name: 'Notion Pro', amount: 16.00, cycle: 'monthly', status: 'active', renewsAt: '2026-05-28' },
  { id: '5', name: 'YouTube Premium', amount: 13.99, cycle: 'monthly', status: 'active', renewsAt: '2026-05-13' },
]

const MOCK_TRANSACTIONS = [
  // May 2026
  { id: 't1', name: 'Netflix', amount: -15.99, date: '2026-05-01', type: 'subscription' },
  { id: 't2', name: 'Spotify', amount: -10.99, date: '2026-05-01', type: 'subscription' },
  { id: 't3', name: 'Wallet top-up', amount: 50.00, date: '2026-05-01', type: 'topup' },
  // April 2026
  { id: 't4', name: 'Notion', amount: -16.00, date: '2026-04-28', type: 'subscription' },
  { id: 't5', name: 'YouTube Premium', amount: -13.99, date: '2026-04-13', type: 'subscription' },
  { id: 't6', name: 'Netflix', amount: -15.99, date: '2026-04-01', type: 'subscription' },
  { id: 't7', name: 'Wallet top-up', amount: 100.00, date: '2026-04-01', type: 'topup' },
]

export function getSubscriptions() {
  const stored = localStorage.getItem(KEYS.subscriptions)
  if (stored) return JSON.parse(stored)
  localStorage.setItem(KEYS.subscriptions, JSON.stringify(MOCK_SUBSCRIPTIONS))
  return MOCK_SUBSCRIPTIONS
}

export function setSubscriptions(array) {
  localStorage.setItem(KEYS.subscriptions, JSON.stringify(array))
}

export function getWallet() {
  const stored = localStorage.getItem(KEYS.wallet)
  return stored !== null ? parseFloat(stored) : 34.50
}

export function setWallet(amount) {
  localStorage.setItem(KEYS.wallet, String(amount))
}

export function getTransactions() {
  const stored = localStorage.getItem(KEYS.transactions)
  if (stored) return JSON.parse(stored)
  localStorage.setItem(KEYS.transactions, JSON.stringify(MOCK_TRANSACTIONS))
  return MOCK_TRANSACTIONS
}

export function getUser() {
  return localStorage.getItem(KEYS.user)
}

export function setUser(name) {
  localStorage.setItem(KEYS.user, name)
}

export function getSwitched() {
  try { return JSON.parse(localStorage.getItem('keeep_switched')) ?? [] }
  catch { return [] }
}

export function addSwitched(name) {
  const list = getSwitched()
  if (!list.includes(name)) {
    localStorage.setItem('keeep_switched', JSON.stringify([...list, name]))
  }
}
