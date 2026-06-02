import { Lock, LogIn, User } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { defaultAdmin, isAdminLoggedIn, loginAdmin } from '../services/adminAuth.js'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState(defaultAdmin.username)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (isAdminLoggedIn()) {
    return <Navigate to="/admin" replace />
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    try {
      loginAdmin(username.trim(), password)
      navigate(location.state?.from || '/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Login gagal.')
    }
  }

  return (
    <section className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-[#176b4d]">Bakso Kalijogo</p>
        <h1 className="mt-2 text-2xl font-black">Login POS Admin</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Masuk menggunakan akun kasir default.</p>

        <div className="mt-5 grid gap-3">
          <label className="grid gap-2">
            <span className="text-sm font-bold text-slate-700">Username</span>
            <span className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2.5 focus-within:border-[#176b4d]">
              <User size={18} className="text-slate-400" />
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="w-full bg-transparent text-sm outline-none"
                autoComplete="username"
              />
            </span>
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-bold text-slate-700">Password</span>
            <span className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2.5 focus-within:border-[#176b4d]">
              <Lock size={18} className="text-slate-400" />
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                className="w-full bg-transparent text-sm outline-none"
                autoComplete="current-password"
                placeholder="admin123"
              />
            </span>
          </label>
        </div>

        {error ? <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

        <button
          type="submit"
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#176b4d] px-4 py-2.5 text-sm font-black text-white"
        >
          <LogIn size={18} />
          Masuk
        </button>
      </form>
    </section>
  )
}
