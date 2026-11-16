import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, ChartNoAxesCombined, ReceiptText } from 'lucide-react'

const formatRupiah = (value) => `Rp${value.toLocaleString('id-ID')}`

function formatTransactionDate(value) {
  return new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function Laporan({ sales, expenses, today }) {
  const [period, setPeriod] = useState('daily')
  const monthKey = today.slice(0, 7)

  const filteredSales = useMemo(() => sales.filter((transaction) => (
    period === 'daily'
      ? transaction.dateKey === today
      : transaction.dateKey.startsWith(monthKey)
  )), [monthKey, period, sales, today])

  const filteredExpenses = useMemo(() => expenses.filter((expense) => (
    period === 'daily'
      ? expense.date === today
      : expense.date.startsWith(monthKey)
  )), [expenses, monthKey, period, today])

  const totalSales = filteredSales.reduce((total, transaction) => total + transaction.total, 0)
  const totalExpenses = filteredExpenses.reduce((total, expense) => total + expense.amount, 0)
  const netProfit = totalSales - totalExpenses
  const periodLabel = period === 'daily' ? 'Hari Ini' : 'Bulan Ini'

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Performa usaha</p>
          <h2 className="mt-1 text-xl font-bold text-gray-800">Laporan</h2>
        </div>
        <div role="group" aria-label="Periode laporan" className="inline-flex rounded-xl bg-gray-100 p-1">
          {[
            { id: 'daily', label: 'Harian' },
            { id: 'monthly', label: 'Bulanan' },
          ].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={period === id}
              onClick={() => setPeriod(id)}
              className={`min-h-9 rounded-lg px-4 text-sm font-semibold transition ${
                period === id ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <section aria-label={`Ringkasan ${periodLabel.toLowerCase()}`} className="mb-6 grid gap-3 sm:grid-cols-3">
        <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-gray-600">Total Penjualan (Omset)</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <ArrowUpRight size={19} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 text-2xl font-extrabold text-gray-900">{formatRupiah(totalSales)}</p>
          <p className="mt-1 text-xs text-gray-500">{filteredSales.length} transaksi {periodLabel.toLowerCase()}</p>
        </article>

        <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-gray-600">Total Pengeluaran</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <ArrowDownRight size={19} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 text-2xl font-extrabold text-gray-900">{formatRupiah(totalExpenses)}</p>
          <p className="mt-1 text-xs text-gray-500">{filteredExpenses.length} pencatatan {periodLabel.toLowerCase()}</p>
        </article>

        <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-gray-600">Laba Bersih</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
              <ChartNoAxesCombined size={19} aria-hidden="true" />
            </span>
          </div>
          <p className={`mt-4 text-2xl font-extrabold ${netProfit < 0 ? 'text-red-600' : 'text-gray-900'}`}>
            {formatRupiah(netProfit)}
          </p>
          <p className="mt-1 text-xs text-gray-500">Omset dikurangi pengeluaran</p>
        </article>
      </section>

      <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-5">
          <div>
            <h3 className="text-sm font-bold text-gray-800">Riwayat transaksi selesai</h3>
            <p className="mt-1 text-xs text-gray-500">{filteredSales.length} transaksi · {periodLabel}</p>
          </div>
          <ReceiptText size={18} className="text-green-700" aria-hidden="true" />
        </div>

        {filteredSales.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead className="bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th scope="col" className="px-4 py-3 sm:px-5">Tanggal &amp; Waktu</th>
                  <th scope="col" className="px-4 py-3">Item</th>
                  <th scope="col" className="px-4 py-3">Pembayaran</th>
                  <th scope="col" className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSales.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600 sm:px-5">{formatTransactionDate(transaction.completedAt)}</td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-xs text-sm font-semibold text-gray-800">
                        {transaction.items.map((item) => `${item.quantity}x ${item.name}`).join(', ')}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-gray-600">{transaction.method === 'cash' ? 'Tunai' : 'QRIS'}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right text-sm font-bold text-gray-900">{formatRupiah(transaction.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <p className="text-sm font-semibold text-gray-700">Belum ada transaksi selesai</p>
            <p className="mt-1 text-xs text-gray-500">Transaksi yang sudah dibayar akan tampil di sini.</p>
          </div>
        )}
      </section>
    </div>
  )
}