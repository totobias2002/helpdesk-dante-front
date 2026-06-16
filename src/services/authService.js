import api from './api'

export const login = (email, password) =>
  api.post('/auth/login', { email, password }).then(r => r.data)

export const register = (nombre, email, password) =>
  api.post('/auth/register', { nombre, email, password }).then(r => r.data)
