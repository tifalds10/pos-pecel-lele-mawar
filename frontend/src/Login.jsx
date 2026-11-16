import { useState } from 'react'
import { ArrowRight, ChefHat, ShieldCheck, Store } from 'lucide-react'

const roles = [
  { id: 'kasir', label: 'Admin', description: 'Kasir HP & Pembayaran', Icon: ChefHat },
  { id: 'owner', label: 'Owner', description: 'Akses seluruh modul POS', Icon: ShieldCheck },
]

export default function Login({ onLogin }) {
  const [selectedRole, setSelectedRole] = useState('kasir')

  function handleSubmit(event) {
    event.preventDefault()
    onLogin(selectedRole)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8">
      <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 sm:p-8">
        <div className="mb-7 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <Store size={23} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-gray-500">Warung Makan</p>
            <h1 className="text-lg font-bold text-gray-900">Pecel Lele Mawar</h1>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Point of Sale</p>
          <h2 className="mt-1 text-2xl font-bold text-gray-900">Masuk</h2>
          <p className="mt-1 text-sm text-gray-500">Pilih role untuk membuka aplikasi.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-gray-700">Masuk sebagai</legend>
            <div className="space-y-3">
              {roles.map(({ id, label, description, Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selectedRole === id}
                  onClick={() => setSelectedRole(id)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                    selectedRole === id
                      ? 'border-green-600 bg-green-50 ring-1 ring-green-600'
                      : 'border-gray-200 bg-white hover:border-green-300'
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${selectedRole === id ? 'bg-white text-green-700' : 'bg-gray-50 text-gray-500'}`}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-gray-800">{label}</span>
                    <span className="mt-0.5 block text-xs text-gray-500">{description}</span>
                  </span>
                  <span className={`h-4 w-4 rounded-full border ${selectedRole === id ? 'border-[5px] border-green-600 bg-white' : 'border-gray-300 bg-white'}`} aria-hidden="true" />
                </button>
              ))}
            </div>
          </fieldset>

          <button
            type="submit"
            className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-bold text-white transition hover:bg-orange-600 active:scale-[0.99]"
          >
            Masuk sebagai {selectedRole === 'owner' ? 'Owner' : 'Admin'}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
      </section>
    </main>
  )
}