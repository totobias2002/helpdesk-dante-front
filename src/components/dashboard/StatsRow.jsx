import { Ticket, AlertCircle, Clock, CheckCircle } from 'lucide-react'
import StatCard from '../ui/StatCard'

export default function StatsRow({ tickets = [] }) {
  const total     = tickets.length
  const pendientes = tickets.filter(t => t.estado === 'PENDIENTE').length
  const enProgreso = tickets.filter(t => t.estado === 'EN_PROGRESO').length
  const cerrados   = tickets.filter(t => t.estado === 'CERRADO' || t.estado === 'FINALIZADO').length

  return (
    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
      <StatCard icon={<Ticket size={20} color="#2563eb" />} label="Total de Tickets" value={total.toLocaleString()} change={10} />
      <StatCard icon={<AlertCircle size={20} color="#f59e0b" />} label="Pendientes" value={pendientes} change={4} />
      <StatCard icon={<Clock size={20} color="#8b5cf6" />} label="En Progreso" value={enProgreso} change={-3} changePositive={false} />
      <StatCard icon={<CheckCircle size={20} color="#16a34a" />} label="Cerrados" value={cerrados.toLocaleString()} change={34} />
    </div>
  )
}
