import { useState, useEffect } from "react"
import api from "../api/axios"
import toast from "react-hot-toast"
import { Plus, Pencil, Trash2, Check, X } from "lucide-react"

const ROLES = ["user", "admin", "super_admin"]

export default function Users() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ username: "", password: "", role: "user" })
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [editData, setEditData] = useState({})

  const fetch = () => api.get("/users").then(r => setUsers(r.data))
  useEffect(() => { fetch() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try { await api.post("/users", form); toast.success("User dibuat!"); setForm({ username: "", password: "", role: "user" }); setShowForm(false); fetch() }
    catch (err) { toast.error(err.response?.data?.message || "Gagal") }
  }

  const handleUpdate = async (id) => {
    try { await api.put(`/users/${id}`, editData); toast.success("Diupdate!"); setEditId(null); fetch() }
    catch (err) { toast.error(err.response?.data?.message || "Gagal") }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus user ini?")) return
    try { await api.delete(`/users/${id}`); toast.success("Dihapus!"); fetch() }
    catch (err) { toast.error(err.response?.data?.message || "Gagal") }
  }

  const roleBadge = (role) => {
    const map = { user: "bg-slate-700 text-slate-300", admin: "bg-blue-400/10 text-blue-400 border border-blue-400/30", super_admin: "bg-purple-400/10 text-purple-400 border border-purple-400/30" }
    return `text-xs px-2.5 py-0.5 rounded-full font-medium ${map[role] || map.user}`
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display font-bold text-2xl text-white">Kelola Users</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-primary hover:bg-blue-600 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition">
          <Plus size={16} /> Tambah User
        </button>
      </div>
      {showForm && (
        <div className="bg-surface border border-slate-700 rounded-2xl p-6 mb-6">
          <h2 className="font-semibold text-white mb-4">Buat User Baru</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-300 mb-1.5 block">Username</label>
                <input type="text" value={form.username} onChange={e => setForm({...form, username: e.target.value})}
                  className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition text-sm"
                  placeholder="Username" required />
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-1.5 block">Password</label>
                <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                  className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition text-sm"
                  placeholder="Password" required />
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-300 mb-1.5 block">Role</label>
              <select value={form.role} onChange={e => setForm({...form, role: e.target.value})}
                className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary transition text-sm">
                {ROLES.map(r => <option key={r} value={r} className="bg-surface">{r}</option>)}
              </select>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-slate-600 text-slate-300 py-2.5 rounded-xl text-sm transition hover:border-slate-400">Batal</button>
              <button type="submit" className="flex-1 bg-primary hover:bg-blue-600 text-white font-semibold py-2.5 rounded-xl text-sm transition">Simpan</button>
            </div>
          </form>
        </div>
      )}
      <div className="space-y-3">
        {users.map(u => (
          <div key={u.id} className="bg-surface border border-slate-700 rounded-xl px-5 py-4">
            {editId === u.id ? (
              <div className="flex items-center gap-3">
                <input type="text" value={editData.username} onChange={e => setEditData({...editData, username: e.target.value})}
                  className="flex-1 bg-muted border border-slate-600 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-primary" placeholder="Username" />
                <input type="password" value={editData.password || ""} onChange={e => setEditData({...editData, password: e.target.value})}
                  className="flex-1 bg-muted border border-slate-600 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-primary" placeholder="Password baru (opsional)" />
                <select value={editData.role} onChange={e => setEditData({...editData, role: e.target.value})}
                  className="bg-muted border border-slate-600 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-primary">
                  {ROLES.map(r => <option key={r} value={r} className="bg-surface">{r}</option>)}
                </select>
                <button onClick={() => handleUpdate(u.id)} className="text-green-400 hover:bg-green-400/10 p-1.5 rounded-lg transition"><Check size={16} /></button>
                <button onClick={() => setEditId(null)} className="text-slate-400 hover:bg-slate-700 p-1.5 rounded-lg transition"><X size={16} /></button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm">
                    {u.username?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">{u.username}</p>
                    <p className="text-slate-500 text-xs">ID: {u.id}</p>
                  </div>
                  <span className={roleBadge(u.role)}>{u.role}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => { setEditId(u.id); setEditData({ username: u.username, role: u.role }) }} className="text-slate-400 hover:text-white hover:bg-slate-700 p-1.5 rounded-lg transition"><Pencil size={15} /></button>
                  <button onClick={() => handleDelete(u.id)} className="text-slate-400 hover:text-red-400 hover:bg-red-400/10 p-1.5 rounded-lg transition"><Trash2 size={15} /></button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
