import { Link, useLocation, useNavigate } from "react-router-dom"
import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { LayoutDashboard, Plus, History, User, Tag, Users, LogOut, ChevronRight, AlertCircle } from "lucide-react"

export default function Sidebar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  const handleLogout = () => { logout(); navigate("/login") }
  const isActive = (path) => path === "/dashboard" ? location.pathname === "/dashboard" : location.pathname === path

  const photoUrl = user?.photo ? `http://localhost:5000/uploads/${user.photo}` : null

  const NavItem = ({ to, icon: Icon, label }) => {
    const active = isActive(to)
    return (
      <Link to={to}
        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition group
          ${active ? "bg-primary text-white" : "text-slate-400 hover:text-white hover:bg-slate-700/50"}`}>
        <Icon size={17} className={active ? "text-white" : "text-slate-500 group-hover:text-white"} />
        {label}
        {active && <ChevronRight size={14} className="ml-auto" />}
      </Link>
    )
  }

  return (
    <>
      <aside className="w-60 min-h-screen bg-surface border-r border-slate-700 flex flex-col sticky top-0">
        {/* Logo */}
        <div className="px-5 py-6 border-b border-slate-700">
          <h1 className="font-display font-bold text-xl text-white tracking-tight">
            Rakyat<span className="text-primary">Nusantara</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Sistem Pengaduan Masyarakat</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider px-4 mb-2">Menu</p>
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem to="/laporan/buat" icon={Plus} label="Buat Laporan" />
          <NavItem to="/history" icon={History} label="History" />

          {(user?.role === "admin" || user?.role === "super_admin") && (
            <>
              <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider px-4 mt-4 mb-2">Manajemen</p>
              <NavItem to="/kategori" icon={Tag} label="Kategori" />
            </>
          )}
          {user?.role === "super_admin" && <NavItem to="/users" icon={Users} label="Users" />}

          <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider px-4 mt-4 mb-2">Akun</p>
          <NavItem to="/profile" icon={User} label="Profile" />
        </nav>

        {/* User info + logout */}
        <div className="px-3 py-4 border-t border-slate-700">
          <Link to="/profile"
            className="flex items-center gap-3 px-3 py-2.5 mb-1 rounded-xl hover:bg-slate-700/50 transition group">
            {/* Foto/Avatar */}
            <div className="w-9 h-9 rounded-xl overflow-hidden bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
              {photoUrl ? (
                <img src={photoUrl} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary text-sm font-bold">{user?.username?.[0]?.toUpperCase()}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-sm font-medium truncate">{user?.username}</p>
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium
                ${user?.role === "super_admin" ? "bg-purple-400/20 text-purple-400"
                  : user?.role === "admin" ? "bg-blue-400/20 text-blue-400"
                  : "bg-slate-700 text-slate-300"}`}>
                {user?.role}
              </span>
            </div>
          </Link>
          <button onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition">
            <LogOut size={17} /> Keluar
          </button>
        </div>
      </aside>

      {/* Logout confirm modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-surface border border-slate-700 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-400/10 border border-red-400/20 flex items-center justify-center">
                <AlertCircle size={20} className="text-red-400" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-white">Keluar dari akun?</h3>
                <p className="text-slate-400 text-sm">Kamu harus login ulang untuk masuk.</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowLogoutModal(false)}
                className="flex-1 border border-slate-600 hover:border-slate-400 text-slate-300 py-2.5 rounded-xl text-sm font-medium transition">
                Batal
              </button>
              <button onClick={handleLogout}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl text-sm font-semibold transition">
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}