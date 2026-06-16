import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Send, ChevronRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getTicketById, asignarTicket, cambiarEstado } from '../services/ticketService'
import { getComentarios, addComentario } from '../services/comentarioService'
import { PrioridadBadge, EstadoBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { COLORS } from '../theme'

const AVATAR_COLORS = ['#2563eb', '#7c3aed', '#16a34a', '#ea580c', '#dc2626']
const avatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]

export default function TicketDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()

  const [ticket, setTicket] = useState(null)
  const [comentarios, setComentarios] = useState([])
  const [nuevoComentario, setNuevoComentario] = useState('')
  const [nuevoEstado, setNuevoEstado] = useState('')
  const [idTecnico, setIdTecnico] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const cargar = async () => {
    const [t, cs] = await Promise.all([getTicketById(id), getComentarios(id)])
    setTicket(t); setComentarios(cs); setLoading(false)
  }

  useEffect(() => { cargar() }, [id])

  const handleAsignar = async () => {
    await asignarTicket(id, isAdmin && idTecnico ? Number(idTecnico) : null)
    cargar()
  }

  const handleCambiarEstado = async () => {
    if (!nuevoEstado) return
    await cambiarEstado(id, nuevoEstado); setNuevoEstado(''); cargar()
  }

  const handleComentario = async e => {
    e.preventDefault()
    if (!nuevoComentario.trim()) return
    setSending(true)
    await addComentario(id, nuevoComentario)
    setNuevoComentario(''); setSending(false); cargar()
  }

  if (loading) return <p style={{ color: COLORS.textMuted }}>Cargando...</p>
  if (!ticket) return <p style={{ color: '#dc2626' }}>Ticket no encontrado.</p>

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.25rem', fontSize: '0.8rem', color: COLORS.textMuted }}>
        <span style={{ cursor: 'pointer', color: COLORS.primary }} onClick={() => navigate('/tickets')}>Tickets</span>
        <ChevronRight size={14} />
        <span>Ticket #{ticket.id}</span>
      </div>

      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: COLORS.textDark }}>
          Ticket #{String(ticket.id).padStart(4, '0')}
        </h2>
        <Button onClick={handleAsignar} variant="secondary">Resolver Ticket</Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
        {/* Left: ticket info */}
        <div>
          <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '1.5rem', marginBottom: '1rem' }}>
            {ticket.categoria && (
              <span style={{ fontSize: '0.7rem', fontWeight: '700', color: COLORS.textMuted, letterSpacing: '0.08em', textTransform: 'uppercase', border: `1px solid ${COLORS.border}`, borderRadius: '4px', padding: '2px 8px', display: 'inline-block', marginBottom: '0.75rem' }}>
                {ticket.categoria}
              </span>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <PrioridadBadge prioridad={ticket.prioridad} />
              <EstadoBadge estado={ticket.estado} />
            </div>

            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.3rem', fontWeight: '700', color: COLORS.textDark }}>{ticket.titulo}</h3>

            <p style={{ margin: '0 0 1.5rem', fontSize: '0.85rem', color: COLORS.textMuted, lineHeight: 1.6 }}>
              <strong style={{ color: COLORS.textDark, display: 'block', marginBottom: '0.25rem' }}>Descripción</strong>
              {ticket.descripcion}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {[
                ['Sucursal',         ticket.sucursal || '-'],
                ['Creator',          ticket.usuarioCreador?.nombre || '-'],
                ['Técnico Asignado', ticket.tecnico?.nombre || 'Sin asignar'],
                ['Fecha Creación',   ticket.fechaCreacion ? new Date(ticket.fechaCreacion).toLocaleString('es-AR') : '-'],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: COLORS.textMuted, fontWeight: '700' }}>
                    {val?.charAt?.(0)?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.7rem', color: COLORS.textMuted }}>{label}</p>
                    <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: '500', color: COLORS.textDark }}>{val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '1.25rem' }}>
            <h4 style={{ margin: '0 0 1rem', fontSize: '0.875rem', fontWeight: '700', color: COLORS.textDark }}>Acciones</h4>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div>
                <label style={lbl}>Cambiar estado</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select value={nuevoEstado} onChange={e => setNuevoEstado(e.target.value)} style={sel}>
                    <option value="">— Seleccionar —</option>
                    <option value="EN_PROGRESO">En progreso</option>
                    <option value="FINALIZADO">Finalizado</option>
                    <option value="CERRADO">Cerrado</option>
                  </select>
                  <Button onClick={handleCambiarEstado} small>Cambiar</Button>
                </div>
              </div>
              {isAdmin && (
                <div>
                  <label style={lbl}>Asignar técnico (ID)</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input value={idTecnico} onChange={e => setIdTecnico(e.target.value)} placeholder="ID" style={{ ...sel, width: '80px' }} />
                    <Button onClick={handleAsignar} small variant="secondary">Asignar</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: comments */}
        <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column', height: 'fit-content' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: COLORS.textDark }}>Hilo de Comentarios</h4>
            <span style={{ backgroundColor: COLORS.primary, color: '#fff', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700', padding: '2px 8px' }}>
              {comentarios.length} MENSAJES
            </span>
          </div>

          <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
            {comentarios.length === 0 ? (
              <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', textAlign: 'center', margin: '1rem 0' }}>Sin comentarios aún.</p>
            ) : comentarios.map(c => {
              const esPropio = c.usuario?.email === user?.email
              return (
                <div key={c.id} style={{ display: 'flex', flexDirection: 'column', alignItems: esPropio ? 'flex-end' : 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: avatarColor(c.usuario?.nombre), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.65rem', fontWeight: '700' }}>
                      {c.usuario?.nombre?.charAt(0).toUpperCase()}
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: '600', color: COLORS.textDark }}>{c.usuario?.nombre}</span>
                    <span style={{ fontSize: '0.7rem', color: COLORS.textMuted }}>· {c.fechaHora ? new Date(c.fechaHora).toLocaleString('es-AR', { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                  </div>
                  <div style={{
                    backgroundColor: esPropio ? COLORS.primary : '#f1f5f9',
                    color: esPropio ? '#fff' : COLORS.textDark,
                    padding: '0.6rem 0.9rem', borderRadius: esPropio ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    fontSize: '0.85rem', maxWidth: '85%', lineHeight: 1.5,
                  }}>
                    {c.comentario}
                  </div>
                </div>
              )
            })}
          </div>

          <form onSubmit={handleComentario} style={{ padding: '1rem', borderTop: `1px solid ${COLORS.border}` }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                placeholder="Escribí un comentario..."
                value={nuevoComentario}
                onChange={e => setNuevoComentario(e.target.value)}
                style={{ flex: 1, border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '0.6rem 0.75rem', fontSize: '0.875rem', outline: 'none' }}
              />
              <button type="submit" disabled={sending} style={{
                backgroundColor: COLORS.primary, border: 'none', borderRadius: '8px',
                width: '38px', height: '38px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Send size={16} color="#fff" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

const lbl = { display: 'block', fontSize: '0.75rem', fontWeight: '500', color: COLORS.textMuted, marginBottom: '0.35rem' }
const sel = { border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '0.5rem 0.75rem', fontSize: '0.85rem', color: COLORS.textDark, outline: 'none' }
