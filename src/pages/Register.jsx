import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import api from "../api/axios"
import toast from "react-hot-toast"

export default function Register() {
  const [form, setForm] = useState({ username: "", password: "" })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post("/auth/register", form)
      toast.success("Register berhasil! Silakan login.")
      navigate("/login")
    } catch (err) {
      toast.error(err.response?.data?.message || "Register gagal")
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
          <h2 className="font-display font-semibold text-xl mb-6">Buat akun baru</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-slate-300 mb-1.5 block">Username</label>
              <input type="text" value={form.username} onChange={e => setForm({...form, username: e.target.value})}
                className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition"
                placeholder="Pilih username" required />
            </div>
            <div>
              <label className="text-sm text-slate-300 mb-1.5 block">Password</label>
              <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition"
                placeholder="Buat password" required />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-primary hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition mt-2">
              {loading ? "Memproses..." : "Daftar"}
            </button>
          </form>
          <p className="text-center text-sm text-slate-400 mt-4">
            Sudah punya akun? <Link to="/login" className="text-primary hover:underline">Masuk</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
