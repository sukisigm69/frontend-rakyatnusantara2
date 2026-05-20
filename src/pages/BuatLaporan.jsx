import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import api from "../api/axios"
import toast from "react-hot-toast"
import { Upload, X } from "lucide-react"

export default function BuatLaporan() {
  const [form, setForm] = useState({ title: "", description: "", category_id: "" })
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => { api.get("/categories").then(r => setCategories(r.data)) }, [])

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append("title", form.title)
      fd.append("description", form.description)
      fd.append("category_id", form.category_id)
      if (image) fd.append("image", image)
      await api.post("/laporan", fd, { headers: { "Content-Type": "multipart/form-data" } })
      toast.success("Laporan berhasil dibuat!")
      navigate("/")
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal membuat laporan")
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="font-display font-bold text-2xl text-white mb-8">Buat Laporan Baru</h1>
      <div className="bg-surface border border-slate-700 rounded-2xl p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm text-slate-300 mb-1.5 block">Judul Laporan</label>
            <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})}
              className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition"
              placeholder="Judul yang jelas dan singkat" required />
          </div>
          <div>
            <label className="text-sm text-slate-300 mb-1.5 block">Kategori</label>
            <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}
              className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary transition" required>
              <option value="" className="bg-surface">Pilih kategori</option>
              {categories.map(c => <option key={c.id} value={c.id} className="bg-surface">{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-300 mb-1.5 block">Deskripsi</label>
            <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
              className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition resize-none h-32"
              placeholder="Jelaskan pengaduan secara detail..." required />
          </div>
          <div>
            <label className="text-sm text-slate-300 mb-1.5 block">Foto Bukti (opsional)</label>
            {preview ? (
              <div className="relative w-full">
                <img src={preview} alt="preview" className="w-full h-48 object-cover rounded-xl" />
                <button type="button" onClick={() => { setImage(null); setPreview(null) }}
                  className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-600 hover:border-primary rounded-xl cursor-pointer transition">
                <Upload size={24} className="text-slate-500 mb-2" />
                <span className="text-slate-500 text-sm">Klik untuk upload foto</span>
                <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
              </label>
            )}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate("/")}
              className="flex-1 border border-slate-600 hover:border-slate-400 text-slate-300 py-2.5 rounded-xl transition text-sm font-medium">Batal</button>
            <button type="submit" disabled={loading}
              className="flex-1 bg-primary hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition">
              {loading ? "Mengirim..." : "Kirim Laporan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
