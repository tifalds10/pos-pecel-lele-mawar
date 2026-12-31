import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, ChartNoAxesCombined, FileSpreadsheet, Printer, ReceiptText } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const formatRupiah = (value) => `Rp${value.toLocaleString('id-ID')}`
const chartColors = {
  sales: '#059669',
  expenses: '#f97316',
  profit: '#2563eb',
  cash: '#059669',
  qris: '#2563eb',
}

function formatTransactionDate(value) {
  return new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function Laporan({ sales, expenses, today, onViewReceipt }) {
  const [period, setPeriod] = useState('daily')
  const [exportError, setExportError] = useState('')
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
  const paymentTotals = filteredSales.reduce((totals, transaction) => {
    if (transaction.method === 'cash') {
      totals.cash += transaction.total
    } else if (transaction.method === 'qris') {
      totals.qris += transaction.total
    }
    return totals
  }, { cash: 0, qris: 0 })
  const financialChartData = [
    { name: 'Omzet', amount: totalSales, color: chartColors.sales },
    { name: 'Pengeluaran', amount: totalExpenses, color: chartColors.expenses },
    { name: 'Laba Bersih', amount: netProfit, color: chartColors.profit },
  ]
  const paymentChartData = [
    { name: 'Tunai', value: paymentTotals.cash, color: chartColors.cash },
    { name: 'QRIS', value: paymentTotals.qris, color: chartColors.qris },
  ]
  const periodLabel = period === 'daily' ? 'Hari Ini' : 'Bulan Ini'
  const exportPeriodLabel = period === 'daily' ? `Harian (${today})` : `Bulanan (${monthKey})`

  async function exportReport() {
    try {
      setExportError('')
      const XLSX = await import('@e965/xlsx')
      const workbook = XLSX.utils.book_new()
      const summarySheet = XLSX.utils.aoa_to_sheet([
        ['Ringkasan Laporan', 'Nilai'],
        ['Periode', exportPeriodLabel],
        ['Total omzet', totalSales],
        ['Total pengeluaran', totalExpenses],
        ['Laba bersih', netProfit],
        ['Total transaksi', filteredSales.length],
        ['Pembayaran Tunai', paymentTotals.cash],
        ['Pembayaran QRIS', paymentTotals.qris],
      ])
      summarySheet['!cols'] = [{ wch: 28 }, { wch: 28 }]
      const summaryCurrencyCells = ['B3', 'B4', 'B5', 'B7', 'B8']
      summaryCurrencyCells.forEach((address) => {
        if (summarySheet[address]) summarySheet[address].z = '"Rp" #,##0'
      })
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Ringkasan Laporan')

      const salesRows = filteredSales.map((transaction) => {
        const items = Array.isArray(transaction.items) ? transaction.items : []
        return [
          transaction.id || 'Tidak tercatat',
          formatTransactionDate(transaction.completedAt),
          transaction.cashier || 'Tidak tercatat',
          items.map((item) => `${item.name} (${item.quantity}x)`).join(', '),
          items.reduce((total, item) => total + item.quantity, 0),
          transaction.total,
          transaction.method === 'cash' ? 'Tunai' : transaction.method === 'qris' ? 'QRIS' : 'Tidak tercatat',
        ]
      })
      const salesSheet = XLSX.utils.aoa_to_sheet([
        ['Nomor transaksi', 'Tanggal & waktu', 'Nama kasir', 'Item menu', 'Jumlah item', 'Total transaksi', 'Metode pembayaran'],
        ...salesRows,
      ])
      salesSheet['!cols'] = [
        { wch: 38 },
        { wch: 22 },
        { wch: 20 },
        { wch: 48 },
        { wch: 14 },
        { wch: 20 },
        { wch: 20 },
      ]
      salesSheet['!autofilter'] = { ref: `A1:G${Math.max(1, salesRows.length + 1)}` }
      salesRows.forEach((_, index) => {
        const cell = salesSheet[`F${index + 2}`]
        if (cell) cell.z = '"Rp" #,##0'
      })
      XLSX.utils.book_append_sheet(workbook, salesSheet, 'Riwayat Penjualan')

      const expenseRows = filteredExpenses.map((expense) => [
        expense.date,
        expense.name,
        expense.category,
        expense.amount,
      ])
      const expenseSheet = XLSX.utils.aoa_to_sheet([
        ['Tanggal', 'Nama pengeluaran', 'Kategori', 'Nominal biaya'],
        ...expenseRows,
      ])
      expenseSheet['!cols'] = [{ wch: 16 }, { wch: 32 }, { wch: 20 }, { wch: 20 }]
      expenseSheet['!autofilter'] = { ref: `A1:D${Math.max(1, expenseRows.length + 1)}` }
      expenseRows.forEach((_, index) => {
        const cell = expenseSheet[`D${index + 2}`]
        if (cell) cell.z = '"Rp" #,##0'
      })
      XLSX.utils.book_append_sheet(workbook, expenseSheet, 'Riwayat Pengeluaran')

      const periodKey = period === 'daily' ? today : monthKey
      XLSX.writeFile(workbook, `laporan-${period}-${periodKey}.xlsx`)
    } catch (error) {
      console.error('Gagal mengekspor laporan Excel.', error)
      setExportError('Export Excel gagal dibuat. Silakan coba kembali.')
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Performa usaha</p>
          <h2 className="mt-1 text-xl font-bold text-gray-800">Laporan</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
          <button
            type="button"
            onClick={exportReport}
            className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-green-600 px-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            <FileSpreadsheet size={17} aria-hidden="true" />
            Export Excel
          </button>
        </div>
      </div>

      {exportError && <p role="alert" className="mb-4 text-xs font-medium text-red-600">{exportError}</p>}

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

      <section aria-label={`Grafik laporan ${periodLabel.toLowerCase()}`} className="mb-6 grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-gray-800">Perbandingan keuangan</h3>
            <p className="mt-1 text-xs text-gray-500">{periodLabel}</p>
          </div>
          <div role="img" aria-label={`Grafik batang omzet ${formatRupiah(totalSales)}, pengeluaran ${formatRupiah(totalExpenses)}, dan laba bersih ${formatRupiah(netProfit)}`} className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financialChartData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `Rp${Number(value).toLocaleString('id-ID')}`}
                  width={76}
                />
                <Tooltip formatter={(value) => formatRupiah(Number(value))} cursor={{ fill: '#f9fafb' }} />
                <Bar dataKey="amount" name="Total" radius={[6, 6, 0, 0]}>
                  {financialChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-gray-800">Proporsi metode pembayaran</h3>
            <p className="mt-1 text-xs text-gray-500">Berdasarkan omzet · {periodLabel}</p>
          </div>
          {totalSales > 0 ? (
            <div role="img" aria-label={`Grafik pembayaran: Tunai ${formatRupiah(paymentTotals.cash)} dan QRIS ${formatRupiah(paymentTotals.qris)}`} className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paymentChartData} dataKey="value" nameKey="name" cx="50%" cy="48%" innerRadius={58} outerRadius={88} paddingAngle={3}>
                    {paymentChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatRupiah(Number(value))} />
                  <Legend verticalAlign="bottom" height={30} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-gray-500">
              Belum ada transaksi pada periode ini
            </div>
          )}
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
            <table className="w-full min-w-[790px] border-collapse text-left">
              <thead className="bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th scope="col" className="px-4 py-3 sm:px-5">Tanggal &amp; Waktu</th>
                  <th scope="col" className="px-4 py-3">Item</th>
                  <th scope="col" className="px-4 py-3">Pembayaran</th>
                  <th scope="col" className="px-4 py-3 text-right">Total</th>
                  <th scope="col" className="px-4 py-3 text-right">Struk</th>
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
                    <td className="px-4 py-3.5 text-right">
                      {onViewReceipt && transaction.id && Array.isArray(transaction.items) ? (
                        <button
                          type="button"
                          onClick={() => onViewReceipt(transaction)}
                          aria-label={`Buka struk transaksi ${transaction.id}`}
                          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-green-200 px-2.5 text-xs font-semibold text-green-700 transition hover:bg-green-50"
                        >
                          <Printer size={14} aria-hidden="true" />
                          Struk
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400">Tidak tersedia</span>
                      )}
                    </td>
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