import api from './api'

export const getCategorias = () => api.get('/categorias').then(r => r.data)
export const createCategoria = (data) => api.post('/categorias', data).then(r => r.data)
export const updateCategoria = (id, data) => api.put(`/categorias/${id}`, data).then(r => r.data)
export const deleteCategoria = (id) => api.delete(`/categorias/${id}`).then(r => r.data)
