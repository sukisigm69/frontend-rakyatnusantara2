import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import api from "../api/axios"
import { useAuth } from "../context/AuthContext"
import StatusBadge from "../components/StatusBadge"
import toast from "react-hot-toast"
import { Trash2, Send, ArrowLeft } from "lucide-react"

export default function DetailLaporan() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [laporan, setLaporan] = useState(null)
  const [comments, setComments] = useState([])
  const [comment, setComment] = useState("")
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    const [l, c] = await Promise.all([api.get(`/laporan/${id}`), api.get(`/comments/${id}`)])
    setLaporan(l.data); setComments(c.data); setLoading(false)
  }
  useEffect(() => { fetchData() }, [id])

  const handleUpdateStatus = async (status) => {
    try { await api.patch(`/laporan/${id}/status`, { status }); toast.success("Status diupdate!"); fetchData() }
    catch { toast.error("Gagal update status") }
  }

  const handleDeleteLaporan = async () => {
    if (!window.confirm("Hapus laporan ini? Semua komentar juga akan ikut terhapus.")) return
    try { await api.delete(`/laporan/${id}`); toast.success("Laporan dihapus"); navigate("/") }
    catch { toast.error("Gagal hapus laporan") }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    try { await api.post("/comments", { laporan_id: id, comment }); setComment(""); fetchData(); toast.success("Komentar dikirim!") }
    catch { toast.error("Gagal kirim komentar") }
  }

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Hapus komentar ini?")) return
    try { await api.delete(`/comments/${commentId}`); toast.success("Komentar dihapus!"); fetchData() }
    catch { toast.error("Gagal hapus komentar") }
  }

  if (loading) return <div className="text-center text-slate-400 py-20">Memuat...</div>
  if (!laporan) return <div className="text-center text-slate-400 py-20">Laporan tidak ditemukan</div>

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <button onClick={() => navigate("/")} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition">
        <ArrowLeft size={16} /> Kembali
      </button>
      <div className="bg-surface border border-slate-700 rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <StatusBadge status={laporan.status} />
              {laporan.name && <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{laporan.name}</span>}
            </div>
            <h1 className="font-display font-bold text-2xl text-white">{laporan.title}</h1>
            <p className="text-slate-400 text-sm mt-1">Oleh: {laporan.username}</p>
          </div>
          {(user?.role === "admin" || user?.role === "super_admin" || user?.id === laporan.user_id) && (
            <button onClick={handleDeleteLaporan} className="text-slate-500 hover:text-red-400 transition p-2 rounded-lg hover:bg-red-400/10">
              <Trash2 size={18} />
            </button>
          )}
        </div>
        {laporan.image && <img src={`http://localhost:5000/uploads/${laporan.image}`} alt="bukti" className="w-full rounded-xl object-cover max-h-80 mb-4" />}
        <p className="text-slate-300 leading-relaxed">{laporan.description}</p>
        {(user?.role === "admin" || user?.role === "super_admin") && (
          <div className="mt-6 pt-5 border-t border-slate-700">
            <p className="text-sm text-slate-400 mb-3 font-medium">Update Status</p>
            <div className="flex gap-2">
              {["pending","approved","rejected"].map(s => (
                <button key={s} onClick={() => handleUpdateStatus(s)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition ${laporan.status === s ? "bg-primary border-primary text-white" : "border-slate-600 text-slate-400 hover:border-slate-400"}`}>
                  {s === "pending" ? "Pending" : s === "approved" ? "Setujui" : "Tolak"}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="bg-surface border border-slate-700 rounded-2xl p-6">
        <h2 className="font-display font-semibold text-lg mb-5">Komentar <span className="text-slate-400 font-normal text-base">({comments.length})</span></h2>
        <form onSubmit={handleComment} className="flex gap-3 mb-6">
          <input type="text" value={comment} onChange={e => setComment(e.target.value)} placeholder="Tulis komentar..."
            className="flex-1 bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition text-sm" />
          <button type="submit" className="bg-primary hover:bg-blue-600 text-white px-4 py-2.5 rounded-xl transition"><Send size={16} /></button>
        </form>
        {comments.length === 0 ? <p className="text-slate-500 text-sm text-center py-6">Belum ada komentar</p> : (
          <div className="space-y-4">
            {comments.map(c => (
              <div key={c.id} className="flex gap-3 group">
                <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">
                  {c.username?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{c.username}</p>
                  <p className="text-slate-300 text-sm mt-0.5">{c.comment}</p>
                </div>
                {(user?.role === "admin" || user?.role === "super_admin" || user?.id === c.user_id) && (
                  <button onClick={() => handleDeleteComment(c.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 hover:bg-red-400/10 p-1.5 rounded-lg transition flex-shrink-0">
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
