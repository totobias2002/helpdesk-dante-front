import api from './api'

export const getEmpresas = () => api.get('/empresas').then(r => r.data)
export const createEmpresa = (data) => api.post('/empresas', data).then(r => r.data)
export const updateEmpresa = (id, data) => api.put(`/empresas/${id}`, data).then(r => r.data)
export const deleteEmpresa = (id) => api.delete(`/empresas/${id}`).then(r => r.data)
