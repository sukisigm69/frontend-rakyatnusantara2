import { createContext, useContext, useState, useEffect, useCallback } from "react"

const AuthContext = createContext()

const decodeToken = (t) => {
  try { return JSON.parse(atob(t.split(".")[1])) }
  catch { return null }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const t = localStorage.getItem("token")
    return t ? decodeToken(t) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem("token"))

  const login = useCallback((newToken) => {
    localStorage.setItem("token", newToken)
    setToken(newToken)
    setUser(decodeToken(newToken))
  }, [])

  // Dipanggil setelah update profile/foto — update token + user state sekaligus
  const refreshToken = useCallback((newToken) => {
    localStorage.setItem("token", newToken)
    setToken(newToken)
    setUser({ ...decodeToken(newToken) }) // spread baru supaya React detect perubahan
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem("token")
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, login, logout, refreshToken }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)