import api from './api'

export const getSucursales = () => api.get('/sucursales').then(r => r.data)
export const createSucursal = (data) => api.post('/sucursales', data).then(r => r.data)
export const updateSucursal = (id, data) => api.put(`/sucursales/${id}`, data).then(r => r.data)
export const deleteSucursal = (id) => api.delete(`/sucursales/${id}`).then(r => r.data)
