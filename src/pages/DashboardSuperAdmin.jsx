import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import api from "../api/axios"
import StatusBadge from "../components/StatusBadge"
import toast from "react-hot-toast"
import { Search, CheckCircle, XCircle, Clock, FileText, Users, Tag, Trash2 } from "lucide-react"
import WelcomeBanner from "../components/WelcomeBanner"

export default function DashboardSuperAdmin() {
  const [laporan, setLaporan] = useState([])
  const [users, setUsers] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [activeTab, setActiveTab] = useState("laporan")
  const [loading, setLoading] = useState(true)

  const fetchAll = async () => {
    const [l, u, c] = await Promise.all([api.get("/laporan"), api.get("/users"), api.get("/categories")])
    setLaporan(l.data); setUsers(u.data); setCategories(c.data); setLoading(false)
  }
  useEffect(() => { fetchAll() }, [])

  const stats = {
    laporan: laporan.length,
    pending: laporan.filter(l => l.status === "pending").length,
    users: users.length,
    categories: categories.length,
  }

  const filtered = laporan.filter(l => {
    const matchSearch = l.title?.toLowerCase().includes(search.toLowerCase()) || l.username?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === "all" || l.status === filterStatus
    return matchSearch && matchStatus
  })

  const handleStatus = async (e, id, status) => {
    e.preventDefault(); e.stopPropagation()
    try { await api.patch(`/laporan/${id}/status`, { status }); toast.success("Status diupdate!"); fetchAll() }
    catch { toast.error("Gagal") }
  }

  const handleDeleteLaporan = async (id) => {
    if (!window.confirm("Hapus laporan ini? Semua komentar juga akan terhapus.")) return
    try { await api.delete(`/laporan/${id}`); toast.success("Laporan dihapus!"); fetchAll() }
    catch { toast.error("Gagal hapus laporan") }
  }

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Hapus user ini?")) return
    try { await api.delete(`/users/${id}`); toast.success("User dihapus!"); fetchAll() }
    catch { toast.error("Gagal") }
  }

  const roleBadge = (role) => {
    const map = { user: "bg-slate-700 text-slate-300", admin: "bg-blue-400/10 text-blue-400 border border-blue-400/30", super_admin: "bg-purple-400/10 text-purple-400 border border-purple-400/30" }
    return `text-xs px-2.5 py-0.5 rounded-full font-medium ${map[role] || map.user}`
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <WelcomeBanner />
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl text-white">Panel Super Admin</h1>
        <p className="text-slate-400 text-sm mt-1">Kontrol penuh atas seluruh sistem</p>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Laporan", value: stats.laporan, icon: FileText, color: "text-blue-400", border: "border-blue-400/20" },
          { label: "Perlu Ditinjau", value: stats.pending, icon: Clock, color: "text-yellow-400", border: "border-yellow-400/20" },
          { label: "Total Users", value: stats.users, icon: Users, color: "text-purple-400", border: "border-purple-400/20" },
          { label: "Kategori", value: stats.categories, icon: Tag, color: "text-green-400", border: "border-green-400/20" },
        ].map(s => (
          <div key={s.label} className={`bg-surface border ${s.border} rounded-xl p-4`}>
            <div className="flex items-center justify-between mb-2"><s.icon size={18} className={s.color} /><p className={`font-display font-bold text-2xl ${s.color}`}>{s.value}</p></div>
            <p className="text-slate-400 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-1 bg-surface border border-slate-700 rounded-xl p-1 mb-6 w-fit">
        {[{ key: "laporan", label: "Laporan", icon: FileText }, { key: "users", label: "Users", icon: Users }, { key: "kategori", label: "Kategori", icon: Tag }].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition ${activeTab === t.key ? "bg-primary text-white" : "text-slate-400 hover:text-white"}`}>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {activeTab === "laporan" && (
        <>
          <div className="flex gap-3 mb-5">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari judul atau pelapor..."
                className="w-full bg-surface border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition" />
            </div>
            <div className="flex gap-2">
              {["all","pending","approved","rejected"].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition ${filterStatus === s ? "bg-primary border-primary text-white" : "border-slate-700 text-slate-400 bg-surface hover:border-slate-500"}`}>
                  {s === "all" ? "Semua" : s === "pending" ? "Pending" : s === "approved" ? "Disetujui" : "Ditolak"}
                </button>
              ))}
            </div>
          </div>
          {loading ? <div className="text-center text-slate-400 py-20">Memuat...</div> : (
            <div className="space-y-3">
              {filtered.map(l => (
                <Link key={l.id} to={`/laporan/${l.id}`} className="block bg-surface border border-slate-700 hover:border-slate-500 rounded-xl p-5 transition group">
                  <div className="flex items-center gap-4">
                    {l.image && <img src={`http://localhost:5000/uploads/${l.image}`} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={l.status} />
                        {l.name && <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{l.name}</span>}
                      </div>
                      <h3 className="font-semibold text-white group-hover:text-primary transition truncate">{l.title}</h3>
                      <p className="text-slate-500 text-xs mt-0.5">Oleh: {l.username}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {l.status === "pending" && (
                        <>
                          <button onClick={e => handleStatus(e, l.id, "approved")}
                            className="flex items-center gap-1 bg-green-400/10 hover:bg-green-400/20 text-green-400 border border-green-400/30 px-3 py-1.5 rounded-lg text-xs font-medium transition">
                            <CheckCircle size={12} /> Setujui
                          </button>
                          <button onClick={e => handleStatus(e, l.id, "rejected")}
                            className="flex items-center gap-1 bg-red-400/10 hover:bg-red-400/20 text-red-400 border border-red-400/30 px-3 py-1.5 rounded-lg text-xs font-medium transition">
                            <XCircle size={12} /> Tolak
                          </button>
                        </>
                      )}
                      <button onClick={e => { e.preventDefault(); e.stopPropagation(); handleDeleteLaporan(l.id) }}
                        className="text-slate-500 hover:text-red-400 hover:bg-red-400/10 p-1.5 rounded-lg transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === "users" && (
        <div className="space-y-3">
          <div className="flex justify-end mb-2">
            <Link to="/users" className="text-primary hover:underline text-sm">+ Tambah user baru</Link>
          </div>
          {users.map(u => (
            <div key={u.id} className="bg-surface border border-slate-700 rounded-xl px-5 py-4 flex items-center justify-between">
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
              <button onClick={() => handleDeleteUser(u.id)} className="text-slate-500 hover:text-red-400 hover:bg-red-400/10 p-1.5 rounded-lg transition">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === "kategori" && (
        <div className="space-y-3">
          <div className="flex justify-end mb-2">
            <Link to="/kategori" className="text-primary hover:underline text-sm">Kelola semua kategori →</Link>
          </div>
          {categories.map(c => (
            <div key={c.id} className="bg-surface border border-slate-700 rounded-xl px-5 py-3.5 flex items-center justify-between">
              <span className="text-white font-medium">{c.name}</span>
              <span className="text-slate-500 text-xs">ID: {c.id}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}