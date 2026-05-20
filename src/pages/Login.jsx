import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import api from "../api/axios"
import toast from "react-hot-toast"

export default function Login() {
  const [form, setForm] = useState({ username: "", password: "" })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post("/auth/login", form)
      login(res.data.token)
      toast.success("Login berhasil!")
      navigate("/")
    } catch (err) {
      toast.error(err.response?.data?.message || "Login gagal")
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-display font-bold text-3xl text-red-500 mb-1">Rakyat<span className="text-white">Nusantara</span></h1>
          <p className="text-slate-400 text-sm">Sistem Pelaporan Pengaduan Masyarakat</p>
        </div>
        <div className="bg-surface border border-slate-700 rounded-2xl p-8">
          <h2 className="font-display font-semibold text-xl mb-6">Masuk ke akun</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-slate-300 mb-1.5 block">Username</label>
              <input type="text" value={form.username} onChange={e => setForm({...form, username: e.target.value})}
                className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition"
                placeholder="Masukkan username" required />
            </div>
            <div>
              <label className="text-sm text-slate-300 mb-1.5 block">Password</label>
              <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition"
                placeholder="Masukkan password" required />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-primary hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition mt-2">
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>
          <p className="text-center text-sm text-slate-400 mt-4">
            Belum punya akun? <Link to="/register" className="text-primary hover:underline">Daftar</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
