import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, ArrowUp, ArrowDown, ArrowUpDown, Ticket, AlertCircle, Clock, CheckCircle, ChevronDown, ChevronRight } from 'lucide-react'
import TicketRow from '../components/tickets/TicketRow'
import StatCard from '../components/ui/StatCard'
import Button from '../components/ui/Button'
import { getTickets } from '../services/ticketService'
import { getUsuarios } from '../services/usuarioService'
import { getGrupos } from '../services/grupoComercialService'
import { useAuth } from '../context/AuthContext'
import { COLORS } from '../theme'
import { parseFechaUTC } from '../utils/fecha'

const ESTADOS = ['', 'PENDIENTE', 'ASIGNADO', 'EN_PROGRESO']
const ESTADOS_CERRADO = ['CERRADO', 'FINALIZADO']
const PRIORIDAD_ORDEN = { BAJA: 1, MEDIA: 2, ALTA: 3, URGENTE: 4, CRITICA: 5 }
const ESTADO_ORDEN = { PENDIENTE: 1, ASIGNADO: 2, EN_PROGRESO: 3, FINALIZADO: 4, CERRADO: 5 }
const nextDir = (cur) => cur === null ? 'asc' : cur === 'asc' ? 'desc' : null

export default function TicketsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const busqueda = searchParams.get('q')?.toLowerCase() || ''
  const { user, isTecnico, isGestor } = useAuth()
  const [tickets, setTickets] = useState([])
  const [tecnicos, setTecnicos] = useState([])
  const [grupos, setGrupos] = useState([])
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroTecnico, setFiltroTecnico] = useState(searchParams.get('tecnico') || '')
  const [filtroGrupo, setFiltroGrupo] = useState(searchParams.get('grupo') || '')
  const [filtroUsuario, setFiltroUsuario] = useState(searchParams.get('usuario') || '')
  const [filtroUsuarioNombre, setFiltroUsuarioNombre] = useState(searchParams.get('nombre') || '')
  const filtroUsuarioRol = searchParams.get('rol') || ''
  const [soloMios, setSoloMios] = useState(false)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [sortField, setSortField] = useState('fecha')
  const [sortDir, setSortDir] = useState('desc')
  const [cerradosAbierto, setCerradosAbierto] = useState(false)
  const [filtroDesde, setFiltroDesde] = useState('')
  const [filtroHasta, setFiltroHasta] = useState('')
  const PER_PAGE = 10

  const handleSort = (field) => {
    if (sortField !== field) {
      setSortField(field)
      setSortDir('asc')
    } else {
      const next = nextDir(sortDir)
      setSortDir(next)
      if (next === null) setSortField(null)
    }
    setPage(1)
  }

  const cargar = () => {
    setLoading(true)
    getTickets(filtroEstado).then(setTickets).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [filtroEstado])
  useEffect(() => {
    if (!isTecnico) {
      getUsuarios().then(u => setTecnicos(u.filter(x => x.rol === 'TECNICO'))).catch(console.error)
      getGrupos().then(setGrupos).catch(console.error)
    }
  }, [isTecnico])

  const ticketsFiltrados = tickets
    .filter(t => !soloMios || t.tecnicos?.some(tec => tec.email === user?.email) || t.usuarioCreador?.email === user?.email)
    .filter(t => !filtroTecnico || t.tecnicos?.some(tec => tec.email === filtroTecnico))
    .filter(t => !filtroGrupo || String(t.grupoComercialId) === filtroGrupo)
    .filter(t => !filtroUsuario || t.tecnicos?.some(tec => tec.email === filtroUsuario) || t.usuarioCreador?.email === filtroUsuario)
    .filter(t => !busqueda || (
      String(t.id).includes(busqueda) ||
      t.titulo?.toLowerCase().includes(busqueda) ||
      t.descripcion?.toLowerCase().includes(busqueda) ||
      t.categoria?.toLowerCase().includes(busqueda)
    ))

  const filtrarFecha = (t) => {
    if (!filtroDesde && !filtroHasta) return true
    const fecha = t.fechaCreacion ? parseFechaUTC(t.fechaCreacion) : null
    if (!fecha) return false
    if (filtroDesde && fecha < new Date(filtroDesde + 'T00:00:00')) return false
    if (filtroHasta && fecha > new Date(filtroHasta + 'T23:59:59')) return false
    return true
  }

  const ticketsActivos  = ticketsFiltrados.filter(t => !ESTADOS_CERRADO.includes(t.estado) && (!filtroEstado || t.estado === filtroEstado) && filtrarFecha(t))
  const ticketsCerrados = ticketsFiltrados.filter(t => ESTADOS_CERRADO.includes(t.estado) && filtrarFecha(t))

  const ticketsOrdenados = sortField && sortDir
    ? [...ticketsActivos].sort((a, b) => {
        let va, vb
        if (sortField === 'id') { va = a.id; vb = b.id }
        else if (sortField === 'prioridad') { va = PRIORIDAD_ORDEN[a.prioridad] ?? 0; vb = PRIORIDAD_ORDEN[b.prioridad] ?? 0 }
        else if (sortField === 'estado') { va = ESTADO_ORDEN[a.estado] ?? 0; vb = ESTADO_ORDEN[b.estado] ?? 0 }
        else if (sortField === 'fecha') { va = a.fechaCreacion ? parseFechaUTC(a.fechaCreacion).getTime() : 0; vb = b.fechaCreacion ? parseFechaUTC(b.fechaCreacion).getTime() : 0 }
        return sortDir === 'asc' ? va - vb : vb - va
      })
    : ticketsActivos

  const abiertos  = ticketsActivos.length
  const urgentes  = ticketsActivos.filter(t => t.prioridad === 'URGENTE').length
  const enProg    = ticketsActivos.filter(t => t.estado === 'EN_PROGRESO').length
  const hoy       = ticketsCerrados.filter(t => {
    if (!t.fechaCreacion) return false
    const d = parseFechaUTC(t.fechaCreacion)
    const n = new Date()
    return d.toDateString() === n.toDateString()
  }).length

  const paginated = ticketsOrdenados.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalPages = Math.ceil(ticketsOrdenados.length / PER_PAGE)

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown size={12} style={{ marginLeft: '4px', opacity: 0.35 }} />
    return sortDir === 'asc'
      ? <ArrowUp size={12} style={{ marginLeft: '4px', color: COLORS.primary }} />
      : <ArrowDown size={12} style={{ marginLeft: '4px', color: COLORS.primary }} />
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <StatCard icon={<Ticket size={20} color="#2563eb" />}      label="Tickets Abiertos"  value={abiertos} />
        <StatCard icon={<AlertCircle size={20} color="#dc2626" />} label="Tickets Urgentes"  value={urgentes} />
        <StatCard icon={<Clock size={20} color="#8b5cf6" />}       label="En Progreso"       value={enProg} />
        <StatCard icon={<CheckCircle size={20} color="#16a34a" />} label="Cerrados Hoy"      value={hoy} />
      </div>

      <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}` }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>

          <div style={{ display: 'flex', gap: '0', border: `1px solid ${COLORS.border}`, borderRadius: '8px', overflow: 'hidden' }}>
            <button
              onClick={() => { setSoloMios(false); setPage(1) }}
              style={{
                padding: '0.4rem 0.9rem', fontSize: '0.8rem', fontWeight: soloMios ? '400' : '600',
                border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                backgroundColor: soloMios ? '#fff' : COLORS.primary,
                color: soloMios ? COLORS.textMuted : '#fff',
              }}
            >
              Todos
            </button>
            <button
              onClick={() => { setSoloMios(true); setPage(1) }}
              style={{
                padding: '0.4rem 0.9rem', fontSize: '0.8rem', fontWeight: soloMios ? '600' : '400',
                border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                backgroundColor: soloMios ? COLORS.primary : '#fff',
                color: soloMios ? '#fff' : COLORS.textMuted,
              }}
            >
              {isTecnico ? 'Asignados a mi' : 'Creados por mi'}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <select
              value={filtroEstado}
              onChange={e => { setFiltroEstado(e.target.value); setPage(1) }}
              style={{ border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '0.4rem 0.75rem', fontSize: '0.85rem', color: COLORS.textDark }}
            >
              {ESTADOS.map(e => <option key={e} value={e}>{e || 'Todos los estados'}</option>)}
            </select>
            {!isTecnico && grupos.length > 0 && (
              <select
                value={filtroGrupo}
                onChange={e => { setFiltroGrupo(e.target.value); setFiltroTecnico(''); setPage(1) }}
                style={{ border: `1px solid ${filtroGrupo ? COLORS.primary : COLORS.border}`, borderRadius: '8px', padding: '0.4rem 0.75rem', fontSize: '0.85rem', color: filtroGrupo ? COLORS.primary : COLORS.textDark, fontWeight: filtroGrupo ? '600' : '400' }}
              >
                <option value=''>Todos los grupos</option>
                {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
              </select>
            )}
            {!isTecnico && tecnicos.length > 0 && (
              <select
                value={filtroTecnico}
                onChange={e => { setFiltroTecnico(e.target.value); setFiltroGrupo(''); setPage(1) }}
                style={{ border: `1px solid ${filtroTecnico ? COLORS.primary : COLORS.border}`, borderRadius: '8px', padding: '0.4rem 0.75rem', fontSize: '0.85rem', color: filtroTecnico ? COLORS.primary : COLORS.textDark, fontWeight: filtroTecnico ? '600' : '400' }}
              >
                <option value=''>Todos los tecnicos</option>
                {tecnicos.map(t => <option key={t.email} value={t.email}>{t.nombre}</option>)}
              </select>
            )}
            <span style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>
              {ticketsActivos.length === 0 ? '0' : `${(page - 1) * PER_PAGE + 1}-${Math.min(page * PER_PAGE, ticketsActivos.length)}`} de {ticketsActivos.length}
            </span>
            {!isTecnico && (
              <Button onClick={() => navigate('/tickets/new')} small>
                <Plus size={14} /> Nuevo Ticket
              </Button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{ fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '500' }}>Fecha:</span>
          <input type="date" value={filtroDesde} onChange={e => { setFiltroDesde(e.target.value); setPage(1) }}
            style={{ border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '0.3rem 0.6rem', fontSize: '0.82rem', color: COLORS.textDark, outline: 'none' }} />
          <span style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>-</span>
          <input type="date" value={filtroHasta} onChange={e => { setFiltroHasta(e.target.value); setPage(1) }}
            style={{ border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '0.3rem 0.6rem', fontSize: '0.82rem', color: COLORS.textDark, outline: 'none' }} />
          {(filtroDesde || filtroHasta) && (
            <button onClick={() => { setFiltroDesde(''); setFiltroHasta(''); setPage(1) }}
              style={{ fontSize: '0.75rem', color: COLORS.primary, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
              Limpiar
            </button>
          )}
        </div>
        </div>

        {busqueda && (
          <div style={{ padding: '0.6rem 1.25rem', backgroundColor: '#eff6ff', borderBottom: '1px solid #bfdbfe', fontSize: '0.8rem', color: '#1d4ed8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Resultados para: <strong>"{searchParams.get('q')}"</strong> - {ticketsFiltrados.length} encontrado{ticketsFiltrados.length !== 1 ? 's' : ''}</span>
            <button onClick={() => navigate('/tickets')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1d4ed8', fontSize: '0.8rem', textDecoration: 'underline' }}>Limpiar</button>
          </div>
        )}
        {filtroUsuario && (
          <div style={{ padding: '0.6rem 1.25rem', backgroundColor: '#f0fdf4', borderBottom: '1px solid #bbf7d0', fontSize: '0.8rem', color: '#15803d', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Tickets de <strong>{filtroUsuarioNombre || filtroUsuario}</strong> ({filtroUsuarioRol === 'TECNICO' ? 'asignados' : 'asignados o creados'}) - {ticketsFiltrados.length + ticketsCerrados.length} en total</span>
            <button onClick={() => { setFiltroUsuario(''); setFiltroUsuarioNombre(''); navigate('/tickets') }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#15803d', fontSize: '0.8rem', textDecoration: 'underline' }}>Limpiar</button>
          </div>
        )}

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {[
                { label: 'ID',        field: 'id' },
                { label: 'Titulo',    field: null },
                { label: 'Prioridad', field: 'prioridad' },
                { label: 'Estado',    field: 'estado' },
                { label: 'Tecnico',   field: null },
                { label: 'Fecha',     field: 'fecha' },
              ].map(({ label, field }) => (
                <th
                  key={label}
                  onClick={field ? () => handleSort(field) : undefined}
                  style={{
                    padding: '0.65rem 1rem', textAlign: 'left', fontSize: '0.7rem',
                    color: sortField === field ? COLORS.primary : COLORS.textMuted,
                    fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em',
                    cursor: field ? 'pointer' : 'default',
                    userSelect: 'none',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                    {label}
                    {field && <SortIcon field={field} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: COLORS.textMuted }}>Cargando...</td></tr>
            ) : paginated.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: COLORS.textMuted }}>No hay tickets.</td></tr>
            ) : paginated.map(t => <TicketRow key={t.id} ticket={t} />)}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem', borderTop: `1px solid ${COLORS.border}` }}>
            <span style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>Filas por pagina: 10</span>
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

      {ticketsCerrados.length > 0 && (
        <div style={{ marginTop: '1.25rem', backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}` }}>
          <button
            onClick={() => setCerradosAbierto(o => !o)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0.9rem 1.25rem', background: 'none', border: 'none', cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              {cerradosAbierto ? <ChevronDown size={16} color={COLORS.textMuted} /> : <ChevronRight size={16} color={COLORS.textMuted} />}
              <span style={{ fontSize: '0.9rem', fontWeight: '600', color: COLORS.textDark }}>Tickets Cerrados / Finalizados</span>
              <span style={{ backgroundColor: '#f1f5f9', border: `1px solid ${COLORS.border}`, borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700', color: COLORS.textMuted, padding: '1px 8px' }}>
                {ticketsCerrados.length}
              </span>
            </div>
          </button>

          {cerradosAbierto && (
            <div style={{ borderTop: `1px solid ${COLORS.border}` }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc' }}>
                    {['ID', 'Titulo', 'Prioridad', 'Estado', 'Tecnico', 'Fecha'].map(label => (
                      <th key={label} style={{ padding: '0.65rem 1rem', textAlign: 'left', fontSize: '0.7rem', color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ticketsCerrados.map(t => <TicketRow key={t.id} ticket={t} />)}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
