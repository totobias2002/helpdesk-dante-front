import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
})

// Inyecta el token JWT en cada request automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Si el token expiró, limpia el storage y redirige al login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const esEndpointAuth = url.includes('/auth/')
    // Redirigir al login si el token expiró o es inválido (401)
    if (!esEndpointAuth && error.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
