import api from './api'

export const getHistorial = (ticketId) =>
  api.get(`/tickets/${ticketId}/historial`).then(r => r.data)
