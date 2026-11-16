import { useEffect, useMemo, useState } from 'react'
import { Search, Plus, ShoppingBag, Store, Clock3, X, Banknote, QrCode, Printer, Check, Utensils, LogOut } from 'lucide-react'
import KelolaMenu from './KelolaMenu.jsx'
import KelolaPengeluaran from './KelolaPengeluaran.jsx'
import Laporan from './Laporan.jsx'
import Login from './Login.jsx'
import qrisImg from './qris.jpeg'

const initialMenuItems = [
  {
    id: 1,
    name: 'Pecel Lele',
    description: 'Sambal, lalapan, nasi',
    price: 18000,
    category: 'Makanan',
    image: 'https://static.promediateknologi.id/crop/0x0:0x0/750x500/webp/photo/2023/05/12/resep-pecel-lele-1980156502.png',
    available: true,
    tag: 'Favorit',
  },
  {
    id: 2,
    name: 'Pecel Ayam',
    description: 'Sambal, lalapan, nasi',
    price: 21000,
    category: 'Makanan',
    image: 'https://www.finnafood.com/blog/wp-content/uploads/2024/05/nasi-pecel-ayam.jpg',
    available: true,
    tag: '',
  },
  {
    id: 3,
    name: 'Ayam Goreng',
    description: 'Gurih dan renyah',
    price: 16000,
    category: 'Makanan',
    image: 'https://image.idntimes.com/post/20250827/small-vecteezy_a-plate-with-a-chicken-and-cucumber-salad_69394271_small_b9f69193-f0fc-4b84-8c7d-22557a351e89.jpg',
    available: true,
    tag: '',
  },
  {
    id: 4,
    name: 'Lele Goreng',
    description: 'Gurih dan renyah',
    price: 13000,
    category: 'Makanan',
    image: 'https://static.promediateknologi.id/crop/0x0:0x0/750x500/webp/photo/2023/05/12/resep-pecel-lele-1980156502.png',
    available: true,
    tag: '',
  },
  {
    id: 5,
    name: 'Tahu & Tempe',
    description: 'Tahu atau tempe',
    price: 2000,
    category: 'Tambahan',
    image: 'https://cdn1-production-images-kly.akamaized.net/wpdlVXwa1Uxh7fpXq1BU2UlNoZE=/1280x720/smart/filters:quality(75):strip_icc():format(webp)/kly-media-production/medias/2992835/original/077027000_1576041752-shutterstock_491763385__1_.jpg',
    available: true,
    tag: '',
  },
  {
    id: 6,
    name: 'Sate',
    description: 'Sate usus dan ati ampela',
    price: 3000,
    category: 'Tambahan',
    image: 'https://cdn.yummy.co.id/content-images/images/20230206/7gXHb58Vn6TkjedY29fAA4U4CYeqsS7d-31363735363539323234d41d8cd98f00b204e9800998ecf8427e.jpg?x-oss-process=image/resize,w_388,h_388,m_fixed,x-oss-process=image/format,webp',
    available: true,
    tag: '',
  },
  {
    id: 7,
    name: 'Soto Ayam',
    description: 'Soto ayam lezat',
    price: 13000,
    category: 'Makanan',
    image: 'https://i.pinimg.com/736x/c2/e0/66/c2e0663c1d56a22298e9da613d13b8bf.jpg',
    available: true,
    tag: '',
  },
  {
    id: 8,
    name: 'Es Teh Manis',
    description: 'Segar, ukuran reguler',
    price: 5000,
    category: 'Minuman',
    image: 'https://asset.kompas.com/crops/9iB_ruTEMU7otPYnbCNVng8zhrQ=/0x0:4939x3293/1200x800/data/photo/2022/09/25/63300cfd403f0.jpg',
    available: true,
    tag: '',
  },
  {
    id: 9,
    name: 'Nasi',
    description: 'Nasi Uduk dan Putih',
    price: 5000,
    category: 'Makanan',
    image: 'https://rbtv.disway.id/upload/fd14a1cbb92091c2dbf57c001902b4bd.jpeg',
    available: true,
    tag: '',
  },
]

const categories = ['Semua', 'Makanan', 'Minuman', 'Tambahan']
const formatRupiah = (value) => `Rp${value.toLocaleString('id-ID')}`
const storeAddress = 'Bogor, Jawa Barat'
const cashierName = 'Admin'
const sessionStorageKey = 'pecel-lele-mawar-session'
const persistentDataKeys = {
  menu: 'menuList',
  sales: 'salesHistory',
  expenses: 'expenseList',
}
const menuDefaultsStorageKey = 'menuListDefaults'
const menuDefaultsSnapshot = JSON.stringify(initialMenuItems)
const getLocalDateKey = (date = new Date()) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

if (typeof window !== 'undefined') {
  try {
    if (window.localStorage.getItem(menuDefaultsStorageKey) !== menuDefaultsSnapshot) {
      window.localStorage.removeItem('menuList')
      window.localStorage.setItem(menuDefaultsStorageKey, menuDefaultsSnapshot)
    }
  } catch (error) {
    console.error('Gagal memperbarui penyimpanan menu bawaan.', error)
  }
}

function readStoredArray(key, fallback) {
  try {
    const storedValue = window.localStorage.getItem(key)
    if (storedValue === null) return fallback

    const parsedValue = JSON.parse(storedValue)
    if (Array.isArray(parsedValue)) return parsedValue

    console.error(`Data localStorage "${key}" bukan berupa daftar. Menggunakan data bawaan.`)
  } catch (error) {
    console.error(`Gagal membaca data localStorage "${key}". Menggunakan data bawaan.`, error)
  }

  return fallback
}

function readSession() {
  try {
    const savedSession = JSON.parse(sessionStorage.getItem(sessionStorageKey))
    return savedSession?.role === 'kasir' || savedSession?.role === 'owner' ? savedSession : null
  } catch {
    return null
  }
}

export default function App() {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [activePage, setActivePage] = useState('kasir')
  const [userSession, setUserSession] = useState(readSession)
  const [menuItems, setMenuItems] = useState(initialMenuItems)
  const [expenses, setExpenses] = useState([])
  const [sales, setSales] = useState([])
  const [persistentDataLoaded, setPersistentDataLoaded] = useState(false)
  const [cart, setCart] = useState({})
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [amountReceived, setAmountReceived] = useState('')
  const [receipt, setReceipt] = useState(null)

  useEffect(() => {
    setMenuItems(readStoredArray(persistentDataKeys.menu, initialMenuItems))
    setSales(readStoredArray(persistentDataKeys.sales, []))
    setExpenses(readStoredArray(persistentDataKeys.expenses, []))
    setPersistentDataLoaded(true)
  }, [])

  useEffect(() => {
    if (!persistentDataLoaded) return

    Object.entries({
      [persistentDataKeys.menu]: menuItems,
      [persistentDataKeys.sales]: sales,
      [persistentDataKeys.expenses]: expenses,
    }).forEach(([key, value]) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value))
      } catch (error) {
        console.error(`Gagal menyimpan data localStorage "${key}".`, error)
      }
    })
  }, [expenses, menuItems, persistentDataLoaded, sales])

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === 'Semua' || item.category === activeCategory
      const matchesQuery = `${item.name} ${item.description}`.toLowerCase().includes(normalizedQuery)
      return matchesCategory && matchesQuery
    })
  }, [activeCategory, menuItems, query])

  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0)
  const cartTotal = menuItems.reduce((total, item) => total + item.price * (cart[item.id] || 0), 0)
  const receivedAmount = paymentMethod === 'qris' ? cartTotal : Number(amountReceived || 0)
  const changeAmount = Math.max(receivedAmount - cartTotal, 0)
  const canCompletePayment = cartCount > 0 && receivedAmount >= cartTotal
  const pageToRender = userSession?.role === 'owner' ? activePage : 'kasir'
  const navigationPages = userSession?.role === 'owner'
    ? [
        { id: 'kasir', label: 'Kasir' },
        { id: 'menu', label: 'Kelola Menu' },
        { id: 'pengeluaran', label: 'Pengeluaran' },
        { id: 'laporan', label: 'Laporan' },
      ]
    : [{ id: 'kasir', label: 'Kasir' }]

  function login(role) {
    const nextSession = { role }
    try {
      sessionStorage.setItem(sessionStorageKey, JSON.stringify(nextSession))
    } catch {
      // The in-memory session still works if browser storage is unavailable.
    }
    setUserSession(nextSession)
    setActivePage('kasir')
  }

  function logout() {
    try {
      sessionStorage.removeItem(sessionStorageKey)
    } catch {
      // Clear the in-memory session even if browser storage is unavailable.
    }
    setUserSession(null)
    setActivePage('kasir')
    setCart({})
    setIsPaymentOpen(false)
    setReceipt(null)
  }

  function addToCart(item) {
    setCart((currentCart) => ({
      ...currentCart,
      [item.id]: (currentCart[item.id] || 0) + 1,
    }))
  }

  function addMenuItem(newItem) {
    setMenuItems((currentItems) => [...currentItems, newItem])
  }

  function updateMenuPrice(itemId, price) {
    setMenuItems((currentItems) => currentItems.map((item) => (
      item.id === itemId ? { ...item, price } : item
    )))
  }

  function toggleMenuAvailability(itemId) {
    const item = menuItems.find((menuItem) => menuItem.id === itemId)
    if (!item) return

    const willBeAvailable = !item.available
    setMenuItems((currentItems) => currentItems.map((menuItem) => (
      menuItem.id === itemId ? { ...menuItem, available: willBeAvailable } : menuItem
    )))

    if (!willBeAvailable) {
      setCart((currentCart) => {
        const nextCart = { ...currentCart }
        delete nextCart[itemId]
        return nextCart
      })
    }
  }

  function deleteMenuItem(itemId) {
    setMenuItems((currentItems) => currentItems.filter((item) => item.id !== itemId))
    setCart((currentCart) => {
      const nextCart = { ...currentCart }
      delete nextCart[itemId]
      return nextCart
    })
  }

  function addExpense(expense) {
    setExpenses((currentExpenses) => [{
      ...expense,
      id: globalThis.crypto?.randomUUID?.() ?? `expense-${Date.now()}`,
      createdAt: Date.now(),
    }, ...currentExpenses])
  }

  function openPayment() {
    setPaymentMethod('cash')
    setAmountReceived(String(cartTotal))
    setReceipt(null)
    setIsPaymentOpen(true)
  }

  function completePayment() {
    if (!canCompletePayment) return

    const completedAt = new Date()
    const paidItems = menuItems
      .filter((item) => cart[item.id])
      .map((item) => ({ ...item, quantity: cart[item.id] }))

    const transaction = {
      id: globalThis.crypto?.randomUUID?.() ?? `sale-${completedAt.getTime()}`,
      items: paidItems,
      total: cartTotal,
      paid: receivedAmount,
      change: changeAmount,
      method: paymentMethod,
      dateKey: getLocalDateKey(completedAt),
      completedAt: completedAt.toISOString(),
    }

    setSales((currentSales) => [transaction, ...currentSales])
    setReceipt({
      ...transaction,
      address: storeAddress,
      cashier: cashierName,
      date: completedAt.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    })
    setCart({})
    setIsPaymentOpen(false)
  }

  function startNewTransaction() {
    setCart({})
    setPaymentMethod('cash')
    setAmountReceived('')
    setIsPaymentOpen(false)
    setReceipt(null)
  }

  if (!userSession) {
    return <Login onLogin={login} />
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${pageToRender === 'kasir' ? 'pb-28' : 'pb-8'}`}>
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 pb-4 pt-4 sm:px-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <Store size={20} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">Pecel Lele</p>
                <h1 className="text-base font-bold text-gray-800">Mawar Bogor</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                <Clock3 size={14} aria-hidden="true" />
                {userSession.role === 'owner' ? 'Owner' : 'Admin'}
              </span>
              <button
                type="button"
                onClick={logout}
                aria-label="Keluar"
                title="Keluar"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              >
                <LogOut size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <nav aria-label="Navigasi aplikasi" className={`grid ${userSession.role === 'owner' ? 'grid-cols-4' : 'grid-cols-1'} rounded-xl bg-gray-100 p-1 ${pageToRender === 'kasir' ? 'mb-4' : ''}`}>
            {navigationPages.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={pageToRender === id}
                onClick={() => setActivePage(id)}
                className={`min-h-10 rounded-lg px-1.5 text-xs font-semibold transition sm:px-2 sm:text-sm ${
                  activePage === id ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {pageToRender === 'kasir' && (
            <label className="flex h-11 items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3.5 transition focus-within:border-green-500 focus-within:bg-white">
              <Search size={18} className="shrink-0 text-gray-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari menu..."
                aria-label="Cari menu"
                className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
            </label>
          )}
        </div>
        {pageToRender === 'kasir' && (
          <nav aria-label="Kategori menu" className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  activeCategory === category
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-600 ring-1 ring-inset ring-gray-200 hover:ring-green-300'
                }`}
              >
                {category}
              </button>
            ))}
          </nav>
        )}
      </header>

      {pageToRender === 'kasir' ? (
        <main className="mx-auto max-w-5xl px-4 pb-8 pt-5 sm:px-6">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Menu hari ini</p>
            <h2 className="mt-1 text-xl font-bold text-gray-800">Pilih menu</h2>
          </div>
          <span className="pb-0.5 text-xs font-medium text-gray-500">{visibleItems.length} menu</span>
        </div>

        {visibleItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {visibleItems.map((item) => (
              <article key={item.id} aria-disabled={!item.available} className={`overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 ${!item.available ? 'pointer-events-none opacity-65 grayscale' : ''}`}>
                <div className="relative aspect-[4/3] bg-gray-100">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-green-700">
                      <Utensils size={28} aria-hidden="true" />
                    </div>
                  )}
                  {item.tag && item.available && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-green-700 shadow-sm">
                      {item.tag}
                    </span>
                  )}
                  {!item.available && (
                    <span className="absolute inset-x-0 bottom-0 bg-gray-800/75 py-2 text-center text-xs font-semibold text-white">Stok habis</span>
                  )}
                  {item.available && (
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      aria-label={`Tambah ${item.name} ke keranjang`}
                      className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-green-700 shadow-md transition hover:bg-green-600 hover:text-white active:scale-95"
                    >
                      <Plus size={19} strokeWidth={2.5} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="truncate text-sm font-bold text-gray-800">{item.name}</h3>
                  <p className="mt-1 truncate text-[11px] text-gray-500">{item.description}</p>
                  <p className="mt-3 text-sm font-bold text-green-700">{formatRupiah(item.price)}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">
            <p className="text-sm font-semibold text-gray-700">Menu tidak ditemukan</p>
            <p className="mt-1 text-xs text-gray-500">Coba kata kunci atau kategori lain.</p>
          </div>
        )}
      </main>

      ) : pageToRender === 'menu' ? (
        <main className="mx-auto max-w-5xl px-4 pb-8 pt-5 sm:px-6">
          <KelolaMenu
            menuItems={menuItems}
            onAddMenu={addMenuItem}
            onUpdatePrice={updateMenuPrice}
            onToggleStock={toggleMenuAvailability}
            onDeleteMenu={deleteMenuItem}
          />
        </main>
      ) : pageToRender === 'pengeluaran' ? (
        <main className="mx-auto max-w-5xl px-4 pb-8 pt-5 sm:px-6">
          <KelolaPengeluaran
            expenses={expenses}
            today={getLocalDateKey()}
            onAddExpense={addExpense}
          />
        </main>
      ) : (
        <main className="mx-auto max-w-5xl px-4 pb-8 pt-5 sm:px-6">
          <Laporan
            sales={sales}
            expenses={expenses}
            today={getLocalDateKey()}
          />
        </main>
      )}

      {pageToRender === 'kasir' && <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(17,24,39,0.06)] backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 sm:px-2">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <ShoppingBag size={20} aria-hidden="true" />
              {cartCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[10px] font-bold text-white">{cartCount}</span>}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs text-gray-500">{cartCount === 1 ? '1 item di keranjang' : `${cartCount} item di keranjang`}</p>
              <p className="truncate text-base font-bold text-gray-800">{formatRupiah(cartTotal)}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={cartCount === 0}
            onClick={openPayment}
            className="min-h-12 shrink-0 rounded-xl bg-orange-500 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none"
          >
            Proses pesanan
          </button>
        </div>
      </div>}

      {isPaymentOpen && pageToRender === 'kasir' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-900/45 sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Tutup pembayaran"
            onClick={() => setIsPaymentOpen(false)}
            className="absolute inset-0 cursor-default"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-title"
            className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Selesaikan transaksi</p>
                <h2 id="payment-title" className="mt-1 text-xl font-bold text-gray-800">Pembayaran</h2>
              </div>
              <button
                type="button"
                aria-label="Tutup pembayaran"
                onClick={() => setIsPaymentOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <div className="mb-5 rounded-xl bg-gray-50 px-4 py-3">
              <p className="text-xs text-gray-500">Total pesanan</p>
              <p className="mt-1 text-2xl font-bold text-gray-800">{formatRupiah(cartTotal)}</p>
              <p className="mt-1 text-xs text-gray-500">{cartCount} item</p>
            </div>

            <fieldset>
              <legend className="mb-2.5 text-sm font-semibold text-gray-700">Metode pembayaran</legend>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'cash', label: 'Tunai', Icon: Banknote },
                  { id: 'qris', label: 'QRIS', Icon: QrCode },
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={paymentMethod === id}
                    onClick={() => setPaymentMethod(id)}
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition ${
                      paymentMethod === id
                        ? 'border-green-600 bg-green-50 text-green-700 ring-1 ring-green-600'
                        : 'border-gray-200 text-gray-600 hover:border-green-300'
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            {paymentMethod === 'cash' ? (
              <div className="mt-5">
                <label htmlFor="amount-received" className="mb-2 block text-sm font-semibold text-gray-700">Uang Diterima</label>
                <div className="flex h-12 items-center rounded-xl border border-gray-200 px-3 focus-within:border-green-500">
                  <span className="mr-2 text-sm font-medium text-gray-500">Rp</span>
                  <input
                    id="amount-received"
                    type="number"
                    min="0"
                    step="500"
                    inputMode="numeric"
                    value={amountReceived}
                    onChange={(event) => setAmountReceived(event.target.value)}
                    className="w-full bg-transparent text-sm font-semibold text-gray-800 outline-none"
                  />
                </div>
                {receivedAmount < cartTotal && (
                  <p role="alert" className="mt-2 text-xs font-medium text-red-600">Nominal uang masih kurang dari total pesanan.</p>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-dashed border-gray-200 pt-3">
                  <span className="text-sm text-gray-600">Kembalian</span>
                  <span className="text-sm font-bold text-green-700">{formatRupiah(changeAmount)}</span>
                </div>
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-center rounded-xl border border-green-200 bg-green-50 p-4 text-center">
  <div className="flex items-center gap-2 text-green-800">
    <QrCode size={18} aria-hidden="true" />
    <p className="text-sm font-semibold">Pembayaran QRIS</p>
  </div>
 <img
  src={qrisImg}
  alt="QRIS Warung Makan Pecel Mawar"
  className="my-3 h-52 w-52 rounded-xl border border-gray-200 bg-white p-2 object-contain shadow-sm"
/>
  <p className="text-xs leading-5 text-green-800">
    Scan QRIS di atas sesuai nominal <span className="font-bold">{formatRupiah(cartTotal)}</span>
  </p>
              </div>
            )}

            <button
              type="button"
              disabled={!canCompletePayment}
              onClick={completePayment}
              className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              <Check size={18} aria-hidden="true" />
              Konfirmasi Bayar
            </button>
          </section>
        </div>
      )}

      {receipt && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/45 p-4 sm:p-6">
          <div className="mx-auto flex min-h-full max-w-md flex-col justify-center">
            <div className="print-hide mb-3 flex items-center justify-between text-white">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500"><Check size={16} aria-hidden="true" /></span>
                Pembayaran berhasil
              </div>
              <button
                type="button"
                aria-label="Tutup struk"
                onClick={() => setReceipt(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>

            <section aria-label="Struk pembayaran" className="print-receipt rounded-2xl bg-white p-5 shadow-xl sm:p-6">
              <header className="border-b border-dashed border-gray-300 pb-4 text-center">
                <h2 className="text-base font-extrabold text-gray-900">Warung Makan Pecel Lele Mawar Bogor</h2>
                <p className="mt-1 text-xs text-gray-500">{receipt.address}</p>
                <div className="mt-2 flex justify-between gap-3 text-xs text-gray-500">
                  <span>Admin: {receipt.cashier}</span>
                  <time>{receipt.date}</time>
                </div>
              </header>

              <div className="space-y-3 border-b border-dashed border-gray-300 py-4">
                {receipt.items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800">{item.name}</p>
                      <p className="mt-0.5 text-xs text-gray-500">{item.quantity} x {formatRupiah(item.price)}</p>
                    </div>
                    <p className="shrink-0 font-semibold text-gray-800">{formatRupiah(item.quantity * item.price)}</p>
                  </div>
                ))}
              </div>

              <dl className="space-y-2.5 py-4 text-sm">
                <div className="flex justify-between font-bold text-gray-900">
                  <dt>Total</dt>
                  <dd>{formatRupiah(receipt.total)}</dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt>Metode</dt>
                  <dd>{receipt.method === 'cash' ? 'Tunai' : 'QRIS'}</dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt>Uang bayar</dt>
                  <dd>{formatRupiah(receipt.paid)}</dd>
                </div>
                <div className="flex justify-between font-semibold text-gray-800">
                  <dt>Kembalian</dt>
                  <dd>{formatRupiah(receipt.change)}</dd>
                </div>
              </dl>

              <footer className="border-t border-dashed border-gray-300 pt-4 text-center text-xs text-gray-500">
                Terima kasih, selamat menikmati.
              </footer>
            </section>

            <div className="print-hide mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-500 px-3 text-sm font-bold text-white transition hover:bg-orange-600"
              >
                <Printer size={18} aria-hidden="true" />
                Cetak Struk
              </button>
              <button
                type="button"
                onClick={startNewTransaction}
                className="min-h-12 rounded-xl border border-green-600 px-3 text-sm font-bold text-green-700 transition hover:bg-green-50"
              >
                Transaksi Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}