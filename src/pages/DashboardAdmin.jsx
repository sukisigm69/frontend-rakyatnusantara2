import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import api from "../api/axios"
import StatusBadge from "../components/StatusBadge"
import toast from "react-hot-toast"
import { Search, CheckCircle, XCircle, Clock, FileText } from "lucide-react"
import WelcomeBanner from "../components/WelcomeBanner"

export default function DashboardAdmin() {
  const [laporan, setLaporan] = useState([])
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [loading, setLoading] = useState(true)

  const fetch = () => api.get("/laporan").then(r => setLaporan(r.data)).finally(() => setLoading(false))
  useEffect(() => { fetch() }, [])

  const stats = {
    total: laporan.length,
    pending: laporan.filter(l => l.status === "pending").length,
    approved: laporan.filter(l => l.status === "approved").length,
    rejected: laporan.filter(l => l.status === "rejected").length,
  }

  const filtered = laporan.filter(l => {
    const matchSearch = l.title?.toLowerCase().includes(search.toLowerCase()) || l.username?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === "all" || l.status === filterStatus
    return matchSearch && matchStatus
  })

  const handleStatus = async (e, id, status) => {
    e.preventDefault(); e.stopPropagation()
    try {
      await api.patch(`/laporan/${id}/status`, { status })
      toast.success("Status diupdate!")
      fetch()
    } catch { toast.error("Gagal") }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <WelcomeBanner />
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl text-white">Panel Admin</h1>
        <p className="text-slate-400 text-sm mt-1">Kelola semua laporan yang masuk</p>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Laporan", value: stats.total, icon: FileText, color: "text-white", border: "border-slate-700" },
          { label: "Menunggu", value: stats.pending, icon: Clock, color: "text-yellow-400", border: "border-yellow-400/20" },
          { label: "Disetujui", value: stats.approved, icon: CheckCircle, color: "text-green-400", border: "border-green-400/20" },
          { label: "Ditolak", value: stats.rejected, icon: XCircle, color: "text-red-400", border: "border-red-400/20" },
        ].map(s => (
          <div key={s.label} className={`bg-surface border ${s.border} rounded-xl p-4`}>
            <div className="flex items-center justify-between mb-2">
              <s.icon size={18} className={s.color} />
              <p className={`font-display font-bold text-2xl ${s.color}`}>{s.value}</p>
            </div>
            <p className="text-slate-400 text-xs">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari judul atau pelapor..."
            className="w-full bg-surface border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition" />
        </div>
        <div className="flex gap-2">
          {["all","pending","approved","rejected"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition ${filterStatus === s ? "bg-primary border-primary text-white" : "border-slate-700 text-slate-400 bg-surface hover:border-slate-500"}`}>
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
                {l.status === "pending" && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={e => handleStatus(e, l.id, "approved")}
                      className="flex items-center gap-1.5 bg-green-400/10 hover:bg-green-400/20 text-green-400 border border-green-400/30 px-3 py-1.5 rounded-lg text-xs font-medium transition">
                      <CheckCircle size={13} /> Setujui
                    </button>
                    <button onClick={e => handleStatus(e, l.id, "rejected")}
                      className="flex items-center gap-1.5 bg-red-400/10 hover:bg-red-400/20 text-red-400 border border-red-400/30 px-3 py-1.5 rounded-lg text-xs font-medium transition">
                      <XCircle size={13} /> Tolak
                    </button>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}