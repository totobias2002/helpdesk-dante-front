import api from './api'

export const getGrupos = () => api.get('/grupos-comerciales').then(r => r.data)
export const createGrupo = (nombre) => api.post('/grupos-comerciales', { nombre }).then(r => r.data)
export const updateGrupo = (id, nombre) => api.put(`/grupos-comerciales/${id}`, { nombre }).then(r => r.data)
export const deleteGrupo = (id) => api.delete(`/grupos-comerciales/${id}`)
export const asignarEmpresaAGrupo = (grupoId, empresaId) => api.patch(`/grupos-comerciales/${grupoId}/empresas/${empresaId}`).then(r => r.data)
export const quitarEmpresaDeGrupo = (grupoId, empresaId) => api.delete(`/grupos-comerciales/${grupoId}/empresas/${empresaId}`).then(r => r.data)
export const asignarGrupoATecnico = (grupoId, usuarioId) => api.patch(`/grupos-comerciales/${grupoId}/tecnicos/${usuarioId}`)
export const quitarGrupoATecnico = (grupoId, usuarioId) => api.delete(`/grupos-comerciales/${grupoId}/tecnicos/${usuarioId}`)
