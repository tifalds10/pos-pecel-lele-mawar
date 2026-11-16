import { useMemo, useState } from 'react'
import { ArrowDownLeft, CalendarDays, Plus, ReceiptText } from 'lucide-react'

const expenseCategories = ['Bahan Baku', 'Operasional', 'Lainnya']
const formatRupiah = (value) => `Rp${value.toLocaleString('id-ID')}`

function formatDate(dateKey) {
  return new Date(`${dateKey}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function KelolaPengeluaran({ expenses, today, onAddExpense }) {
  const [form, setForm] = useState({
    date: today,
    name: '',
    category: 'Bahan Baku',
    amount: '',
  })
  const [formError, setFormError] = useState('')

  const todaysExpenses = useMemo(
    () => expenses.filter((expense) => expense.date === today),
    [expenses, today],
  )
  const totalToday = todaysExpenses.reduce((total, expense) => total + expense.amount, 0)
  const sortedExpenses = [...expenses].sort((first, second) => (
    second.date.localeCompare(first.date) || second.createdAt - first.createdAt
  ))

  function handleSubmit(event) {
    event.preventDefault()
    const name = form.name.trim()
    const amount = Number(form.amount)

    if (!form.date || !name || !Number.isFinite(amount) || amount <= 0) {
      setFormError('Lengkapi tanggal, nama pengeluaran, dan jumlah biaya yang valid.')
      return
    }

    onAddExpense({ ...form, name, amount })
    setForm((currentForm) => ({ ...currentForm, name: '', amount: '' }))
    setFormError('')
  }

  return (
    <div>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Arus kas keluar</p>
          <h2 className="mt-1 text-xl font-bold text-gray-800">Kelola Pengeluaran</h2>
        </div>
        <span className="hidden items-center gap-1.5 pb-0.5 text-xs font-medium text-gray-500 sm:flex">
          <CalendarDays size={15} aria-hidden="true" />
          {formatDate(today)}
        </span>
      </div>

      <section className="mb-5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-700">
            <ArrowDownLeft size={18} aria-hidden="true" />
          </span>
          <h3 className="text-sm font-bold text-gray-800">Total Pengeluaran Hari Ini</h3>
        </div>
        <p className="text-2xl font-extrabold text-gray-900">{formatRupiah(totalToday)}</p>
        <p className="mt-1 text-xs text-gray-500">{todaysExpenses.length} pencatatan pada {formatDate(today)}</p>
      </section>

      <form onSubmit={handleSubmit} className="mb-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-700">
            <Plus size={18} aria-hidden="true" />
          </span>
          <h3 className="text-sm font-bold text-gray-800">Catat pengeluaran</h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(145px,0.8fr)_minmax(200px,1.5fr)_minmax(155px,0.9fr)_minmax(145px,0.8fr)_auto]">
          <label className="text-xs font-semibold text-gray-600">
            Tanggal
            <input
              required
              type="date"
              value={form.date}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, date: event.target.value }))}
              className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm font-normal text-gray-800 outline-none transition focus:border-green-500"
            />
          </label>
          <label className="text-xs font-semibold text-gray-600">
            Nama Pengeluaran
            <input
              required
              value={form.name}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, name: event.target.value }))}
              placeholder="Belanja Lele & Ayam di Pasar"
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
              {expenseCategories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold text-gray-600">
            Jumlah Biaya (Rp)
            <input
              required
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={form.amount}
              onChange={(event) => setForm((currentForm) => ({ ...currentForm, amount: event.target.value }))}
              placeholder="50000"
              className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm font-normal text-gray-800 outline-none transition focus:border-green-500"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-bold text-white transition hover:bg-orange-600 lg:w-auto"
            >
              <Plus size={17} aria-hidden="true" />
              Simpan
            </button>
          </div>
        </div>
        {formError && <p role="alert" className="mt-3 text-xs font-medium text-red-600">{formError}</p>}
      </form>

      <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-5">
          <div>
            <h3 className="text-sm font-bold text-gray-800">Riwayat pengeluaran</h3>
            <p className="mt-1 text-xs text-gray-500">{expenses.length} pencatatan</p>
          </div>
          <ReceiptText size={18} className="text-green-700" aria-hidden="true" />
        </div>

        {sortedExpenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead className="bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th scope="col" className="px-4 py-3 sm:px-5">Tanggal</th>
                  <th scope="col" className="px-4 py-3">Nama Pengeluaran</th>
                  <th scope="col" className="px-4 py-3">Kategori</th>
                  <th scope="col" className="px-4 py-3 text-right">Jumlah Biaya</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sortedExpenses.map((expense) => (
                  <tr key={expense.id} className={expense.date === today ? '' : 'text-gray-500'}>
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm sm:px-5">{formatDate(expense.date)}</td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-gray-800">{expense.name}</td>
                    <td className="px-4 py-3.5 text-sm">{expense.category}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right text-sm font-semibold text-gray-800">{formatRupiah(expense.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-gray-500">Belum ada pengeluaran yang dicatat.</p>
        )}
      </section>
    </div>
  )
}