import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { LogOut, FileText, Users, LayoutDashboard, Tag } from "lucide-react"

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate("/login") }
  return (
    <nav className="bg-surface border-b border-slate-700 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <Link to="/" className="font-display font-bold text-xl text-white tracking-tight">
        Rakyat<span className="text-primary">Nusantara</span>
      </Link>
      <div className="flex items-center gap-2">
        <Link to="/" className="flex items-center gap-1.5 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-muted transition text-sm">
          <LayoutDashboard size={15} /> Dashboard
        </Link>
        <Link to="/laporan/buat" className="flex items-center gap-1.5 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-muted transition text-sm">
          <FileText size={15} /> Buat Laporan
        </Link>
        {(user?.role === "admin" || user?.role === "super_admin") && (
          <Link to="/kategori" className="flex items-center gap-1.5 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-muted transition text-sm">
            <Tag size={15} /> Kategori
          </Link>
        )}
        {user?.role === "super_admin" && (
          <Link to="/users" className="flex items-center gap-1.5 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg hover:bg-muted transition text-sm">
            <Users size={15} /> Users
          </Link>
        )}
        <div className="ml-2 pl-2 border-l border-slate-600 flex items-center gap-2">
          <span className="text-xs bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded-full font-medium">{user?.role}</span>
          <button onClick={handleLogout} className="flex items-center gap-1.5 text-slate-400 hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-400/10 transition text-sm">
            <LogOut size={15} /> Keluar
          </button>
        </div>
      </div>
    </nav>
  )
}
