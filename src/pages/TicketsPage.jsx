import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Filter, ArrowUpDown, Ticket, AlertCircle, Clock, CheckCircle } from 'lucide-react'
import TicketRow from '../components/tickets/TicketRow'
import StatCard from '../components/ui/StatCard'
import Button from '../components/ui/Button'
import { getTickets } from '../services/ticketService'
import { COLORS } from '../theme'

const ESTADOS = ['', 'PENDIENTE', 'ASIGNADO', 'EN_PROGRESO', 'FINALIZADO', 'CERRADO']

export default function TicketsPage() {
  const navigate = useNavigate()
  const [tickets, setTickets] = useState([])
  const [filtroEstado, setFiltroEstado] = useState('')
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const PER_PAGE = 10

  const cargar = () => {
    setLoading(true)
    getTickets(filtroEstado).then(setTickets).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [filtroEstado])

  const abiertos  = tickets.filter(t => t.estado !== 'CERRADO' && t.estado !== 'FINALIZADO').length
  const urgentes  = tickets.filter(t => t.prioridad === 'CRITICA' || t.prioridad === 'URGENTE').length
  const enProg    = tickets.filter(t => t.estado === 'EN_PROGRESO').length
  const hoy       = tickets.filter(t => {
    if (!t.fechaCreacion) return false
    const d = new Date(t.fechaCreacion)
    const n = new Date()
    return d.toDateString() === n.toDateString()
  }).length

  const paginated = tickets.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalPages = Math.ceil(tickets.length / PER_PAGE)

  return (
    <div>
      {/* Mini stats */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <StatCard icon={<Ticket size={20} color="#2563eb" />}      label="Tickets Abiertos"  value={abiertos} change={12} />
        <StatCard icon={<AlertCircle size={20} color="#dc2626" />} label="Tickets Urgentes"  value={urgentes} />
        <StatCard icon={<Clock size={20} color="#8b5cf6" />}       label="En Progreso"       value={enProg} />
        <StatCard icon={<CheckCircle size={20} color="#16a34a" />} label="Cerrados Hoy"      value={hoy} />
      </div>

      {/* Table card */}
      <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}` }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem', borderBottom: `1px solid ${COLORS.border}`, flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="secondary" small>
              <Filter size={14} /> Filtrar
            </Button>
            <Button variant="secondary" small>
              <ArrowUpDown size={14} /> Ordenar
            </Button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <select
              value={filtroEstado}
              onChange={e => { setFiltroEstado(e.target.value); setPage(1) }}
              style={{ border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '0.4rem 0.75rem', fontSize: '0.85rem', color: COLORS.textDark }}
            >
              {ESTADOS.map(e => <option key={e} value={e}>{e || 'Todos los estados'}</option>)}
            </select>
            <span style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>
              Mostrando {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, tickets.length)} de {tickets.length}
            </span>
            <Button onClick={() => navigate('/tickets/new')} small>
              <Plus size={14} /> Nuevo Ticket
            </Button>
          </div>
        </div>

        {/* Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['ID', 'Título', 'Prioridad', 'Estado', 'Técnico', 'Fecha', 'Acción'].map(h => (
                <th key={h} style={{ padding: '0.65rem 1rem', textAlign: 'left', fontSize: '0.7rem', color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: COLORS.textMuted }}>Cargando...</td></tr>
            ) : paginated.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: COLORS.textMuted }}>No hay tickets.</td></tr>
            ) : paginated.map(t => <TicketRow key={t.id} ticket={t} />)}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem', borderTop: `1px solid ${COLORS.border}` }}>
            <span style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>
              Filas por página: 10
            </span>
            <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                <button
                  key={p} onClick={() => setPage(p)}
                  style={{
                    width: '28px', height: '28px', borderRadius: '6px', border: `1px solid ${COLORS.border}`,
                    backgroundColor: page === p ? COLORS.primary : '#fff',
                    color: page === p ? '#fff' : COLORS.textDark,
                    cursor: 'pointer', fontSize: '0.8rem', fontWeight: page === p ? '700' : '400',
                  }}
                >
                  {p}
                </button>
              ))}
              {totalPages > 5 && <span style={{ color: COLORS.textMuted }}>...</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
