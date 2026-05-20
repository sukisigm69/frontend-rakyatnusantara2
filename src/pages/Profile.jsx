import { useState, useEffect, useRef } from "react"
import api from "../api/axios"
import { useAuth } from "../context/AuthContext"
import toast from "react-hot-toast"
import { Lock, FileText, CheckCircle, XCircle, Clock, Save, Eye, EyeOff, Camera } from "lucide-react"

export default function Profile() {
  const { user, refreshToken } = useAuth()
  const [laporan, setLaporan] = useState([])
  const [formUsername, setFormUsername] = useState("")
  const [formPassword, setFormPassword] = useState({ newPass: "", confirm: "" })
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [savingUsername, setSavingUsername] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const fileRef = useRef()

  useEffect(() => {
    if (user) setFormUsername(user.username || "")
    api.get("/laporan/my").then(r => setLaporan(r.data)).catch(() => {})
  }, [user])

  const stats = {
    total: laporan.length,
    pending: laporan.filter(l => l.status === "pending").length,
    approved: laporan.filter(l => l.status === "approved").length,
    rejected: laporan.filter(l => l.status === "rejected").length,
  }

  const photoUrl = user?.photo
    ? `http://localhost:5000/uploads/${user.photo}`
    : null

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploadingPhoto(true)
    try {
      const fd = new FormData()
      fd.append("photo", file)
      const res = await api.post(`/users/${user.id}/photo`, fd, {
        headers: { "Content-Type": "multipart/form-data" }
      })
      if (res.data.token) refreshToken(res.data.token)
      toast.success("Foto profile diupdate!")
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal upload foto")
    } finally { setUploadingPhoto(false) }
  }

  const handleUpdateUsername = async (e) => {
    e.preventDefault()
    if (!formUsername.trim()) return
    if (formUsername === user?.username) { toast.error("Username tidak berubah"); return }
    setSavingUsername(true)
    try {
      const res = await api.put(`/users/${user.id}`, { username: formUsername })
      if (res.data.token) refreshToken(res.data.token)
      toast.success("Username berhasil diupdate!")
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal update username")
    } finally { setSavingUsername(false) }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (formPassword.newPass.length < 4) { toast.error("Password minimal 4 karakter"); return }
    if (formPassword.newPass !== formPassword.confirm) { toast.error("Konfirmasi password tidak cocok!"); return }
    setSavingPassword(true)
    try {
      await api.put(`/users/${user.id}`, { password: formPassword.newPass })
      toast.success("Password berhasil diupdate!")
      setFormPassword({ newPass: "", confirm: "" })
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal update password")
    } finally { setSavingPassword(false) }
  }

  const roleBadgeColor = {
    user: "bg-slate-700 text-slate-300",
    admin: "bg-blue-400/10 text-blue-400 border border-blue-400/30",
    super_admin: "bg-purple-400/10 text-purple-400 border border-purple-400/30"
  }

  const PasswordInput = ({ value, onChange, placeholder, show, onToggle }) => (
    <div className="relative">
      <input type={show ? "text" : "password"} value={value} onChange={onChange}
        className="w-full bg-muted border border-slate-600 rounded-xl px-4 py-2.5 pr-11 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition"
        placeholder={placeholder} required />
      <button type="button" onClick={onToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition">
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="font-display font-bold text-2xl text-white mb-8">Profile Saya</h1>

      {/* Profile card dengan foto */}
      <div className="bg-surface border border-slate-700 rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-6">
          {/* Avatar dengan tombol upload */}
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-primary/20 border border-primary/30 flex items-center justify-center">
              {photoUrl ? (
                <img src={photoUrl} alt="profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary text-3xl font-bold">{user?.username?.[0]?.toUpperCase()}</span>
              )}
            </div>
            <button onClick={() => fileRef.current.click()} disabled={uploadingPhoto}
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-primary hover:bg-blue-600 border-2 border-dark rounded-full flex items-center justify-center transition disabled:opacity-50">
              <Camera size={13} className="text-white" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
          </div>

          <div>
            <h2 className="font-display font-bold text-xl text-white">{user?.username}</h2>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium mt-1.5 inline-block ${roleBadgeColor[user?.role] || roleBadgeColor.user}`}>
              {user?.role}
            </span>
            <p className="text-slate-500 text-xs mt-1.5">Klik ikon kamera untuk ganti foto</p>
          </div>
        </div>
      </div>

      {/* Statistik laporan */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Laporan", value: stats.total, icon: FileText, color: "text-white", border: "border-slate-700" },
          { label: "Pending", value: stats.pending, icon: Clock, color: "text-yellow-400", border: "border-yellow-400/20" },
          { label: "Disetujui", value: stats.approved, icon: CheckCircle, color: "text-green-400", border: "border-green-400/20" },
          { label: "Ditolak", value: stats.rejected, icon: XCircle, color: "text-red-400", border: "border-red-400/20" },
        ].map(s => (
          <div key={s.label} className={`bg-surface border ${s.border} rounded-xl p-4`}>
            <div className="flex items-center justify-between mb-1">
              <s.icon size={16} className={s.color} />
              <p className={`font-display font-bold text-2xl ${s.color}`}>{s.value}</p>
            </div>
            <p className="text-slate-400 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Update username */}
      <div className="bg-surface border border-slate-700 rounded-2xl p-6 mb-4">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
            <span className="text-primary text-xs font-bold">@</span>
          </div>
          <h3 className="font-semibold text-white">Ubah Username</h3>
        </div>
        <form onSubmit={handleUpdateUsername} className="flex gap-3">
          <input type="text" value={formUsername} onChange={e => setFormUsername(e.target.value)}
            className="flex-1 bg-muted border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition"
            placeholder="Username baru" required />
          <button type="submit" disabled={savingUsername}
            className="flex items-center gap-2 bg-primary hover:bg-blue-600 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition">
            <Save size={15} /> {savingUsername ? "Menyimpan..." : "Simpan"}
          </button>
        </form>
      </div>

      {/* Update password */}
      <div className="bg-surface border border-slate-700 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
            <Lock size={14} className="text-primary" />
          </div>
          <h3 className="font-semibold text-white">Ubah Password</h3>
        </div>
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label className="text-sm text-slate-300 mb-1.5 block">Password Baru</label>
            <PasswordInput value={formPassword.newPass}
              onChange={e => setFormPassword({...formPassword, newPass: e.target.value})}
              placeholder="Minimal 4 karakter" show={showNew} onToggle={() => setShowNew(!showNew)} />
          </div>
          <div>
            <label className="text-sm text-slate-300 mb-1.5 block">Konfirmasi Password Baru</label>
            <PasswordInput value={formPassword.confirm}
              onChange={e => setFormPassword({...formPassword, confirm: e.target.value})}
              placeholder="Ulangi password baru" show={showConfirm} onToggle={() => setShowConfirm(!showConfirm)} />
            {formPassword.confirm && formPassword.newPass !== formPassword.confirm && (
              <p className="text-red-400 text-xs mt-1.5">❌ Password tidak cocok</p>
            )}
            {formPassword.confirm && formPassword.newPass === formPassword.confirm && formPassword.confirm.length >= 4 && (
              <p className="text-green-400 text-xs mt-1.5">✓ Password cocok</p>
            )}
          </div>
          <button type="submit" disabled={savingPassword}
            className="flex items-center gap-2 bg-primary hover:bg-blue-600 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition">
            <Save size={15} /> {savingPassword ? "Menyimpan..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  )
}