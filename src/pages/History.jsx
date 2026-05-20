import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import api from "../api/axios"
import { useAuth } from "../context/AuthContext"
import StatusBadge from "../components/StatusBadge"
import { FileText, Search, Filter } from "lucide-react"

export default function History() {
  const { user } = useAuth()
  const [laporan, setLaporan] = useState([])
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // admin & super_admin lihat semua, user lihat punya sendiri
    const endpoint = (user?.role === "admin" || user?.role === "super_admin") ? "/laporan" : "/laporan/my"
    api.get(endpoint).then(r => setLaporan(r.data)).finally(() => setLoading(false))
  }, [user])

  const filtered = laporan.filter(l => {
    const matchSearch = l.title?.toLowerCase().includes(search.toLowerCase()) ||
      l.username?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === "all" || l.status === filterStatus
    return matchSearch && matchStatus
  })

  const groupByDate = (items) => {
    const groups = {}
    items.forEach(l => {
      // pakai id sebagai urutan karena mungkin tidak ada created_at
      const key = `Laporan #${Math.ceil(l.id / 5) * 5}`
      if (!groups[key]) groups[key] = []
      groups[key].push(l)
    })
    return groups
  }

  const groups = groupByDate(filtered)

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl text-white">History Laporan</h1>
        <p className="text-slate-400 text-sm mt-1">
          {user?.role === "user" ? "Semua laporan yang pernah kamu buat" : "Semua laporan yang pernah masuk"}
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari laporan..."
            className="w-full bg-surface border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition" />
        </div>
        <div className="flex items-center gap-2 bg-surface border border-slate-700 rounded-xl px-3">
          <Filter size={15} className="text-slate-500" />
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="bg-transparent text-slate-300 text-sm py-2 focus:outline-none">
            <option value="all" className="bg-surface">Semua Status</option>
            <option value="pending" className="bg-surface">Pending</option>
            <option value="approved" className="bg-surface">Disetujui</option>
            <option value="rejected" className="bg-surface">Ditolak</option>
          </select>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-3 mb-8">
        {[
          { label: "Total", count: laporan.length, color: "text-white" },
          { label: "Pending", count: laporan.filter(l => l.status === "pending").length, color: "text-yellow-400" },
          { label: "Disetujui", count: laporan.filter(l => l.status === "approved").length, color: "text-green-400" },
          { label: "Ditolak", count: laporan.filter(l => l.status === "rejected").length, color: "text-red-400" },
        ].map(s => (
          <div key={s.label} className="bg-surface border border-slate-700 rounded-xl p-4 text-center">
            <p className={`font-display font-bold text-2xl ${s.color}`}>{s.count}</p>
            <p className="text-slate-400 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="text-center text-slate-400 py-20">Memuat history...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-slate-400 py-20">
          <FileText size={40} className="mx-auto mb-3 opacity-30" />
          <p>Tidak ada laporan ditemukan</p>
        </div>
      ) : (
        /* Timeline style */
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-700" />
          <div className="space-y-4 pl-12">
            {filtered.map((l, idx) => (
              <div key={l.id} className="relative">
                {/* dot */}
                <div className={`absolute -left-[2.15rem] top-4 w-3 h-3 rounded-full border-2 border-dark
                  ${l.status === "approved" ? "bg-green-400" : l.status === "rejected" ? "bg-red-400" : "bg-yellow-400"}`} />
                <Link to={`/laporan/${l.id}`}
                  className="block bg-surface border border-slate-700 hover:border-slate-500 rounded-xl p-5 transition group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <StatusBadge status={l.status} />
                        {l.name && <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{l.name}</span>}
                        <span className="text-xs text-slate-600">#{l.id}</span>
                      </div>
                      <h3 className="font-semibold text-white group-hover:text-primary transition truncate">{l.title}</h3>
                      <p className="text-slate-400 text-sm mt-1 line-clamp-1">{l.description}</p>
                      {(user?.role === "admin" || user?.role === "super_admin") && (
                        <p className="text-slate-600 text-xs mt-2">Pelapor: {l.username}</p>
                      )}
                    </div>
                    {l.image && (
                      <img src={`http://localhost:5000/uploads/${l.image}`} alt=""
                        className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                    )}
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
