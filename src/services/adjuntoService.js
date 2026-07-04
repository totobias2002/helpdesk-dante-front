import api from './api'

export const getAdjuntos = (ticketId) =>
  api.get(`/tickets/${ticketId}/adjuntos`).then(r => r.data)

export const subirAdjunto = (ticketId, archivo) => {
  const form = new FormData()
  form.append('archivo', archivo)
  return api.post(`/tickets/${ticketId}/adjuntos`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data)
}

export const eliminarAdjunto = (id) =>
  api.delete(`/adjuntos/${id}`)

export const descargarAdjunto = async (id, nombreArchivo) => {
  const res = await api.get(`/adjuntos/${id}`, { responseType: 'blob' })
  const url = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = url
  a.download = nombreArchivo
  a.click()
  URL.revokeObjectURL(url)
}

export const getUrlAdjunto = (id) => {
  const token = localStorage.getItem('token')
  return `http://localhost:8080/api/adjuntos/${id}?token=${token}`
}
