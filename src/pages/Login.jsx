import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth, db } from '../services/firebase.js'

export default function Login() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleGoogleLogin() {
    setIsLoading(true)
    setError('')

    try {
      const provider = new GoogleAuthProvider()
      const result = await signInWithPopup(auth, provider)
      const user = result.user

      await setDoc(
        doc(db, 'admins', user.uid),
        {
          name: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          role: 'admin',
          lastLoginAt: serverTimestamp(),
        },
        { merge: true },
      )

      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Login Google gagal. Coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-[#176b4d]">Bakso Kalijogo</p>
        <h1 className="mt-2 text-2xl font-bold">Login Admin</h1>
        <p className="mt-2 text-sm text-slate-600">Firebase Authentication akan digunakan untuk login admin.</p>
        {error ? (
          <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        ) : null}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="mt-6 w-full rounded-md bg-[#176b4d] px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? 'Memproses...' : 'Masuk dengan Google'}
        </button>
      </div>
    </section>
  )
}
