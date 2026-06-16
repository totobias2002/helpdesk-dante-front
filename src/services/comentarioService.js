import api from './api'

export const getComentarios = (idTicket) =>
  api.get(`/comentarios/ticket/${idTicket}`).then(r => r.data)

export const addComentario = (idTicket, comentario) =>
  api.post(`/comentarios/ticket/${idTicket}`, { comentario }).then(r => r.data)
