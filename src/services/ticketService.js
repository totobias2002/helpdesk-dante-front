import api from './api'

export const getTickets = (estado) =>
  api.get('/tickets', { params: estado ? { estado } : {} }).then(r => r.data)

export const getTicketById = (id) =>
  api.get(`/tickets/${id}`).then(r => r.data)

export const createTicket = (data) =>
  api.post('/tickets', data).then(r => r.data)

export const asignarTicket = (id, idTecnico) =>
  api.patch(`/tickets/${id}/asignar`, null, { params: idTecnico ? { idTecnico } : {} }).then(r => r.data)

export const cambiarEstado = (id, nuevoEstado) =>
  api.patch(`/tickets/${id}/estado`, null, { params: { nuevoEstado } }).then(r => r.data)

export const desasignarTicket = (id, idTecnico) =>
  api.patch(`/tickets/${id}/desasignar`, null, { params: idTecnico ? { idTecnico } : {} }).then(r => r.data)

export const updateTicket = (id, data) =>
  api.put(`/tickets/${id}`, data).then(r => r.data)

export const deleteTicket = (id) =>
  api.delete(`/tickets/${id}`)
