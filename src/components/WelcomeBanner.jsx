import { useAuth } from "../context/AuthContext"

export default function WelcomeBanner() {
  const { user } = useAuth()

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 11) return "Selamat pagi"
    if (hour < 15) return "Selamat siang"
    if (hour < 18) return "Selamat sore"
    return "Selamat malam"
  }

  const getRoleDesc = () => {
    if (user?.role === "super_admin") return "Anda memiliki akses penuh ke seluruh sistem."
    if (user?.role === "admin") return "Kelola dan tinjau laporan yang masuk."
    return "Pantau dan kelola pengaduan yang kamu kirimkan."
  }

  const photoUrl = user?.photo ? `http://localhost:5000/uploads/${user.photo}` : null

  return (
    <div className="bg-gradient-to-r from-primary/20 to-blue-600/10 border border-primary/20 rounded-2xl p-6 mb-8 flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl overflow-hidden bg-primary/30 border border-primary/40 flex items-center justify-center flex-shrink-0">
        {photoUrl ? (
          <img src={photoUrl} alt="avatar" className="w-full h-full object-cover" />
        ) : (
          <span className="text-primary text-xl font-bold">{user?.username?.[0]?.toUpperCase()}</span>
        )}
      </div>
      <div>
        <p className="text-slate-400 text-sm">{getGreeting()},</p>
        <h2 className="font-display font-bold text-xl text-white">{user?.username} 👋</h2>
        <p className="text-slate-400 text-sm mt-0.5">{getRoleDesc()}</p>
      </div>
    </div>
  )
}