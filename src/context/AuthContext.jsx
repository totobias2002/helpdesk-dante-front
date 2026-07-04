import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token')
    const nombre = localStorage.getItem('nombre')
    const email = localStorage.getItem('email')
    const rol = localStorage.getItem('rol')
    return token ? { token, nombre, email, rol } : null
  })

  const login = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('nombre', data.nombre)
    localStorage.setItem('email', data.email)
    localStorage.setItem('rol', data.rol)
    setUser(data)
  }

  const logout = () => {
    localStorage.clear()
    setUser(null)
  }

  const isSuperAdmin = user?.rol === 'SUPER_ADMIN'
  const isAdmin = user?.rol === 'ADMIN'
  const isTecnico = user?.rol === 'TECNICO'
  // Permisos de gestión (asignar técnico, ver opciones admin): ADMIN y SUPER_ADMIN
  const isGestor = isAdmin || isSuperAdmin

  return (
    <AuthContext.Provider value={{ user, login, logout, isSuperAdmin, isAdmin, isTecnico, isGestor }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
