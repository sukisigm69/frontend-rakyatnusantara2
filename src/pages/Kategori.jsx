import { useState, useEffect } from "react"
import api from "../api/axios"
import { useAuth } from "../context/AuthContext"
import toast from "react-hot-toast"
import { Plus, Pencil, Trash2, Check, X } from "lucide-react"

export default function Kategori() {
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [newName, setNewName] = useState("")
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState("")

  const fetch = () => api.get("/categories").then(r => setCategories(r.data))
  useEffect(() => { fetch() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    try { await api.post("/categories", { name: newName }); toast.success("Kategori dibuat!"); setNewName(""); fetch() }
    catch (err) { toast.error(err.response?.data?.message || "Gagal") }
  }

  const handleUpdate = async (id) => {
    try { await api.put(`/categories/${id}`, { name: editName }); toast.success("Diupdate!"); setEditId(null); fetch() }
    catch (err) { toast.error(err.response?.data?.message || "Gagal") }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus kategori ini?")) return
    try { await api.delete(`/categories/${id}`); toast.success("Dihapus!"); fetch() }
    catch (err) { toast.error(err.response?.data?.message || "Gagal") }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="font-display font-bold text-2xl text-white mb-8">Kelola Kategori</h1>
      <form onSubmit={handleCreate} className="flex gap-3 mb-8">
        <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="Nama kategori baru..."
          className="flex-1 bg-surface border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition" />
        <button type="submit" className="flex items-center gap-2 bg-primary hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition">
          <Plus size={16} /> Tambah
        </button>
      </form>
      <div className="space-y-3">
        {categories.map(c => (
          <div key={c.id} className="bg-surface border border-slate-700 rounded-xl px-5 py-3.5 flex items-center justify-between">
            {editId === c.id ? (
              <input type="text" value={editName} onChange={e => setEditName(e.target.value)} autoFocus
                className="flex-1 bg-muted border border-slate-600 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-primary" />
            ) : (
              <span className="text-white font-medium">{c.name}</span>
            )}
            <div className="flex items-center gap-1 ml-3">
              {editId === c.id ? (
                <>
                  <button onClick={() => handleUpdate(c.id)} className="text-green-400 hover:bg-green-400/10 p-1.5 rounded-lg transition"><Check size={15} /></button>
                  <button onClick={() => setEditId(null)} className="text-slate-400 hover:bg-slate-700 p-1.5 rounded-lg transition"><X size={15} /></button>
                </>
              ) : (
                <>
                  <button onClick={() => { setEditId(c.id); setEditName(c.name) }} className="text-slate-400 hover:text-white hover:bg-slate-700 p-1.5 rounded-lg transition"><Pencil size={15} /></button>
                  {user?.role === "super_admin" && (
                    <button onClick={() => handleDelete(c.id)} className="text-slate-400 hover:text-red-400 hover:bg-red-400/10 p-1.5 rounded-lg transition"><Trash2 size={15} /></button>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
