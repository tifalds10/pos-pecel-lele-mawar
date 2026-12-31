import { useState } from 'react'
import { Plus, Trash2, Utensils } from 'lucide-react'

const categories = ['Makanan', 'Minuman', 'Tambahan']

export default function KelolaMenu({ menuItems, onAddMenu, onUpdatePrice, onToggleStock, onDeleteMenu }) {
  const [form, setForm] = useState({ name: '', price: '', category: 'Makanan' })
  const [formError, setFormError] = useState('')
  const [priceDrafts, setPriceDrafts] = useState({})

  function handleSubmit(event) {
    event.preventDefault()
    const name = form.name.trim()
    const price = Number(form.price)

    if (!name || !Number.isFinite(price) || price <= 0) {
      setFormError('Isi nama menu dan harga lebih dari nol.')
      return
    }

    onAddMenu({
      id: globalThis.crypto?.randomUUID?.() ?? `menu-${Date.now()}`,
      name,
      price,
      category: form.category,
      description: form.category,
      image: '',
      available: true,
      tag: '',
    })
    setForm({ name: '', price: '', category: 'Makanan' })
    setFormError('')
  }

  function savePrice(itemId) {
    const draft = priceDrafts[itemId]
    if (draft === undefined) return

    const price = Number(draft)
    if (draft !== '' && Number.isFinite(price) && price > 0) {
      onUpdatePrice(itemId, price)
    }

    setPriceDrafts((currentDrafts) => {
      const nextDrafts = { ...currentDrafts }
      delete nextDrafts[itemId]
      return nextDrafts
    })
  }

  return (
    <div>
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Katalog</p>
        <h2 className="mt-1 text-xl font-bold text-gray-800">Kelola Menu</h2>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-700">
            <Plus size={18} aria-hidden="true" />
          </span>
          <h3 className="text-sm font-bold text-gray-800">Tambah menu baru</h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(140px,0.8fr)_minmax(160px,0.9fr)_auto]">
          <label className="text-xs font-semibold text-gray-600">
            Nama Menu
            <input
              required
              value={form.name}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, name: event.target.value }))}
              placeholder="Contoh: Nasi Uduk"
              className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm font-normal text-gray-800 outline-none transition focus:border-green-500"
            />
          </label>
          <label className="text-xs font-semibold text-gray-600">
            Harga (Rp)
            <input
              required
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={form.price}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, price: event.target.value }))}
              placeholder="18000"
              className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm font-normal text-gray-800 outline-none transition focus:border-green-500"
            />
          </label>
          <label className="text-xs font-semibold text-gray-600">
            Kategori
            <select
              value={form.category}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, category: event.target.value }))}
              className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-normal text-gray-800 outline-none transition focus:border-green-500"
            >
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-bold text-white transition hover:bg-orange-600 sm:w-auto"
            >
              <Plus size={17} aria-hidden="true" />
              Tambah Menu
            </button>
          </div>
        </div>
        {formError && <p role="alert" className="mt-3 text-xs font-medium text-red-600">{formError}</p>}
      </form>

      <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-5">
          <div>
            <h3 className="text-sm font-bold text-gray-800">Daftar menu</h3>
            <p className="mt-1 text-xs text-gray-500">{menuItems.length} menu terdaftar</p>
          </div>
          <Utensils size={18} className="text-green-700" aria-hidden="true" />
        </div>

        {menuItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead className="bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th scope="col" className="px-4 py-3 sm:px-5">Nama Menu</th>
                  <th scope="col" className="px-4 py-3">Kategori</th>
                  <th scope="col" className="px-4 py-3">Harga</th>
                  <th scope="col" className="px-4 py-3">Ketersediaan</th>
                  <th scope="col" className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {menuItems.map((item) => (
                  <tr key={item.id} className={!item.available ? 'bg-gray-50/80' : ''}>
                    <td className="px-4 py-3.5 sm:px-5">
                      <span className={`text-sm font-semibold ${item.available ? 'text-gray-800' : 'text-gray-500'}`}>{item.name}</span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-gray-500">{item.category}</td>
                    <td className="px-4 py-3.5">
                      <label className="flex h-10 w-32 items-center rounded-lg border border-gray-200 bg-white px-2.5 focus-within:border-green-500">
                        <span className="mr-1.5 text-xs text-gray-400">Rp</span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          inputMode="numeric"
                          aria-label={`Harga ${item.name}`}
                          value={priceDrafts[item.id] ?? item.price}
                          onChange={(event) => setPriceDrafts((currentDrafts) => ({ ...currentDrafts, [item.id]: event.target.value }))}
                          onBlur={() => savePrice(item.id)}
                          onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }}
                          className="w-full min-w-0 bg-transparent text-sm font-semibold text-gray-800 outline-none"
                        />
                      </label>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.available}
                          aria-label={`${item.available ? 'Tersedia' : 'Tidak tersedia'}: ${item.name}`}
                          onClick={() => onToggleStock(item.id)}
                          className={`relative h-6 w-11 shrink-0 rounded-full transition ${item.available ? 'bg-green-600' : 'bg-gray-300'}`}
                        >
                          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${item.available ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                        </button>
                        <span className={`whitespace-nowrap text-xs font-medium ${item.available ? 'text-green-700' : 'text-gray-500'}`}>
                          {item.available ? 'Tersedia' : 'Tidak Tersedia'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteMenu(item.id)}
                        aria-label={`Hapus ${item.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-gray-500">Belum ada menu. Tambahkan menu pertama di atas.</p>
        )}
      </section>
    </div>
  )
}