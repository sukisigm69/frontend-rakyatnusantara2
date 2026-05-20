import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Toaster } from "react-hot-toast"
import { AuthProvider, useAuth } from "./context/AuthContext"
import Layout from "./components/Layout"

import Landing from "./pages/Landing"
import Login from "./pages/Login"
import Register from "./pages/Register"
import DashboardUser from "./pages/DashboardUser"
import DashboardAdmin from "./pages/DashboardAdmin"
import DashboardSuperAdmin from "./pages/DashboardSuperAdmin"
import BuatLaporan from "./pages/BuatLaporan"
import DetailLaporan from "./pages/DetailLaporan"
import Kategori from "./pages/Kategori"
import Users from "./pages/Users"
import History from "./pages/History"
import Profile from "./pages/Profile"

const PrivateRoute = ({ children, roles }) => {
  const { user, token } = useAuth()
  if (!token) return <Navigate to="/login" />
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" />
  return <Layout>{children}</Layout>
}

const DashboardRouter = () => {
  const { user } = useAuth()
  if (user?.role === "super_admin") return <DashboardSuperAdmin />
  if (user?.role === "admin") return <DashboardAdmin />
  return <DashboardUser />
}

function AppRoutes() {
  const { token } = useAuth()
  return (
    <Routes>
      {/* Landing — selalu bisa diakses */}
      <Route path="/" element={<Landing />} />

      {/* Auth — redirect ke dashboard kalau sudah login */}
      <Route path="/login" element={token ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={token ? <Navigate to="/dashboard" /> : <Register />} />

      {/* Dashboard & fitur — butuh login */}
      <Route path="/dashboard" element={<PrivateRoute><DashboardRouter /></PrivateRoute>} />
      <Route path="/laporan/buat" element={<PrivateRoute><BuatLaporan /></PrivateRoute>} />
      <Route path="/laporan/:id" element={<PrivateRoute><DetailLaporan /></PrivateRoute>} />
      <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
      <Route path="/kategori" element={<PrivateRoute roles={["admin","super_admin"]}><Kategori /></PrivateRoute>} />
      <Route path="/users" element={<PrivateRoute roles={["super_admin"]}><Users /></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid #334155" }
        }} />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}