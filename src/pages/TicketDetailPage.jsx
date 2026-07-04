import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Send, ChevronRight, MapPin, User as UserIcon, Wrench, Calendar, X, Activity, Pencil } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useConfirm } from '../context/ConfirmContext'
import { getTicketById, asignarTicket, desasignarTicket, cambiarEstado, updateTicket, deleteTicket } from '../services/ticketService'
import { getComentarios, addComentario } from '../services/comentarioService'
import { getHistorial } from '../services/historialService'
import { getUsuarios } from '../services/usuarioService'
import { getEmpresas } from '../services/empresaService'
import { getSucursales } from '../services/sucursalService'
import { getCategorias } from '../services/categoriaService'
import { PrioridadBadge, EstadoBadge } from '../components/ui/Badge'
import AdjuntosSection from '../components/tickets/AdjuntosSection'
import Button from '../components/ui/Button'
import { COLORS } from '../theme'
import { formatFechaHora, formatHora, parseFechaUTC } from '../utils/fecha'

const AVATAR_COLORS = ['#2563eb', '#7c3aed', '#16a34a', '#ea580c', '#dc2626']
const avatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]

export default function TicketDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isGestor, isTecnico } = useAuth()
  const confirm = useConfirm()

  const [ticket, setTicket] = useState(null)
  const [comentarios, setComentarios] = useState([])
  const [historial, setHistorial] = useState([])
  const [nuevoComentario, setNuevoComentario] = useState('')
  const [nuevoEstado, setNuevoEstado] = useState('')
  const [idTecnico, setIdTecnico] = useState('')
  const [tecnicos, setTecnicos] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [editando, setEditando] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [empresas, setEmpresas] = useState([])
  const [sucursales, setSucursales] = useState([])
  const [categorias, setCategorias] = useState([])
  const [savingEdit, setSavingEdit] = useState(false)
  const [editEmpresaId, setEditEmpresaId] = useState('')

  const cargar = async () => {
    try {
      const [t, cs, hs] = await Promise.all([getTicketById(id), getComentarios(id), getHistorial(id)])
      setTicket(t); setComentarios(cs); setHistorial(hs); setNuevoEstado(t.estado)
    } catch (err) {
      console.error('Error cargando ticket:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargar() }, [id])
  useEffect(() => {
    if (isGestor) {
      getUsuarios().then(u => setTecnicos(u.filter(x => x.rol === 'TECNICO'))).catch(console.error)
      getEmpresas().then(setEmpresas).catch(console.error)
      getSucursales().then(setSucursales).catch(console.error)
      getCategorias().then(setCategorias).catch(console.error)
    }
  }, [isGestor])

  const abrirEdicion = () => {
    setEditEmpresaId(ticket.idEmpresa ? String(ticket.idEmpresa) : '')
    setEditForm({
      titulo: ticket.titulo || '',
      descripcion: ticket.descripcion || '',
      prioridad: ticket.prioridad || '',
      idSucursal: ticket.idSucursal ? String(ticket.idSucursal) : '',
      idCategoria: ticket.idCategoria ? String(ticket.idCategoria) : '',
    })
    setEditando(true)
  }

  const handleGuardarEdicion = async () => {
    if (!editForm.titulo.trim() || !editForm.descripcion.trim()) return
    setSavingEdit(true)
    try {
      setError('')
      await updateTicket(id, {
        titulo: editForm.titulo,
        descripcion: editForm.descripcion,
        prioridad: editForm.prioridad || undefined,
        idSucursal: editForm.idSucursal ? Number(editForm.idSucursal) : undefined,
        idCategoria: editForm.idCategoria ? Number(editForm.idCategoria) : undefined,
      })
      setEditando(false)
      cargar()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Error al guardar cambios'
      setError(typeof msg === 'string' ? msg : 'Error al guardar cambios')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleAsignar = async () => {
    try {
      setError('')
      await asignarTicket(id, isGestor && idTecnico ? Number(idTecnico) : null)
      cargar()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Error al asignar'
      setError(typeof msg === 'string' ? msg : 'Error al asignar')
    }
  }

  const handleDesasignar = async (idTecnicoObjetivo) => {
    const mensaje = idTecnicoObjetivo ? '¿Desasignar a este técnico del ticket?' : '¿Desasignarte de este ticket?'
    if (!await confirm(mensaje)) return
    try {
      setError('')
      await desasignarTicket(id, idTecnicoObjetivo)
      cargar()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Error al desasignar'
      setError(typeof msg === 'string' ? msg : 'Error al desasignar')
    }
  }

  const handleCambiarEstado = async () => {
    if (!nuevoEstado || nuevoEstado === ticket.estado) return
    try {
      setError('')
      await cambiarEstado(id, nuevoEstado)
      cargar()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'No tenés permiso para cambiar el estado de este ticket'
      setError(typeof msg === 'string' ? msg : 'Error al cambiar estado')
    }
  }

  const handleEliminar = async () => {
    if (!await confirm(`¿Eliminar el ticket #${String(ticket.id).padStart(4, '0')}? Esta acción no se puede deshacer.`)) return
    try {
      await deleteTicket(id)
      navigate('/tickets')
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Error al eliminar el ticket'
      setError(typeof msg === 'string' ? msg : 'Error al eliminar el ticket')
    }
  }

  const handleReabrir = async () => {
    if (!await confirm('¿Reabrir este ticket? Volverá a estado Pendiente.')) return
    try {
      setError('')
      await cambiarEstado(id, 'PENDIENTE')
      cargar()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Error al reabrir'
      setError(typeof msg === 'string' ? msg : 'Error al reabrir')
    }
  }

  const handleComentario = async e => {
    e.preventDefault()
    if (!nuevoComentario.trim()) return
    setSending(true)
    try {
      await addComentario(id, nuevoComentario)
      setNuevoComentario(''); cargar()
    } catch (err) {
      console.error('Error enviando comentario:', err)
    } finally {
      setSending(false)
    }
  }

  if (loading) return <p style={{ color: COLORS.textMuted }}>Cargando...</p>
  if (!ticket) return <p style={{ color: '#dc2626' }}>Ticket no encontrado.</p>

  const esCerrado   = ticket.estado === 'CERRADO'
  const estaAsignado = ticket.tecnicos?.some(t => t.email === user?.email)
  const puedeCambiarEstado = !esCerrado && isGestor
  const puedecomentar      = !esCerrado
  const puedeAsignar       = !esCerrado && isGestor

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.25rem', fontSize: '0.8rem', color: COLORS.textMuted }}>
        <span style={{ cursor: 'pointer', color: COLORS.primary }} onClick={() => navigate('/tickets')}>Tickets</span>
        <ChevronRight size={14} />
        <span>Ticket #{ticket.id}</span>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: COLORS.textDark }}>
          Ticket #{String(ticket.id).padStart(4, '0')}
        </h2>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          {isGestor && !editando && (
            <>
              {!esCerrado && (
                <Button onClick={abrirEdicion} variant="secondary" small>
                  <Pencil size={13} /> Editar
                </Button>
              )}
              {esCerrado && (
                <Button onClick={handleReabrir} variant="secondary" small>↩ Reabrir</Button>
              )}
              <Button onClick={handleEliminar} variant="danger" small>Eliminar</Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.85rem', color: '#dc2626', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{error}</span>
          <button onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', fontSize: '1rem', lineHeight: 1 }}>×</button>
        </div>
      )}

      {esCerrado && (
        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          🔒 Este ticket está <strong>cerrado</strong>. No se pueden agregar comentarios ni modificar su estado.
          {isGestor && <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: COLORS.primary }}>Usá "Reabrir" para volver a activarlo.</span>}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* Columna izquierda */}
        <div>
          {/* Card info */}
          <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${editando ? COLORS.primary : COLORS.border}`, padding: '1.5rem', marginBottom: '1rem' }}>
            {editando ? (
              /* ── Modo edición ── */
              <div>
                <p style={{ margin: '0 0 1rem', fontSize: '0.8rem', fontWeight: '600', color: COLORS.primary }}>Editando ticket</p>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={lbl}>Título *</label>
                  <input
                    value={editForm.titulo}
                    onChange={e => setEditForm(f => ({ ...f, titulo: e.target.value }))}
                    maxLength={100}
                    style={inp}
                  />
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={lbl}>Descripción *</label>
                  <textarea
                    value={editForm.descripcion}
                    onChange={e => setEditForm(f => ({ ...f, descripcion: e.target.value }))}
                    maxLength={500}
                    rows={4}
                    style={{ ...inp, resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={lbl}>Prioridad</label>
                    <select value={editForm.prioridad} onChange={e => setEditForm(f => ({ ...f, prioridad: e.target.value }))} style={inp}>
                      <option value="BAJA">Baja</option>
                      <option value="MEDIA">Media</option>
                      <option value="ALTA">Alta</option>
                      <option value="URGENTE">Urgente</option>
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Categoría</label>
                    <select value={editForm.idCategoria} onChange={e => setEditForm(f => ({ ...f, idCategoria: e.target.value }))} style={inp}>
                      <option value="">Sin categoría</option>
                      {categorias.map(c => <option key={c.id} value={String(c.id)}>{c.nombre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Empresa</label>
                    <select
                      value={editEmpresaId}
                      onChange={e => { setEditEmpresaId(e.target.value); setEditForm(f => ({ ...f, idSucursal: '' })) }}
                      style={inp}
                    >
                      <option value="">Seleccionar...</option>
                      {empresas.map(e => <option key={e.id} value={String(e.id)}>{e.nombre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Sucursal</label>
                    <select
                      value={editForm.idSucursal}
                      onChange={e => setEditForm(f => ({ ...f, idSucursal: e.target.value }))}
                      disabled={!editEmpresaId}
                      style={{ ...inp, opacity: editEmpresaId ? 1 : 0.5 }}
                    >
                      <option value="">{editEmpresaId ? 'Seleccionar...' : 'Primero elegí empresa'}</option>
                      {sucursales.filter(s => String(s.empresa?.id) === editEmpresaId).map(s => <option key={s.id} value={String(s.id)}>{s.nombre}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
                  <Button variant="secondary" onClick={() => setEditando(false)} small>Cancelar</Button>
                  <Button onClick={handleGuardarEdicion} disabled={savingEdit} small>
                    {savingEdit ? 'Guardando...' : 'Guardar cambios'}
                  </Button>
                </div>
              </div>
            ) : (
              /* ── Modo lectura ── */
              <>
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

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                  {[
                    ['Sucursal',       ticket.sucursal || '-',               MapPin],
                    ['Creador',        ticket.usuarioCreador?.nombre || '-', UserIcon],
                    ['Fecha Creación', formatFechaHora(ticket.fechaCreacion), Calendar],
                  ].map(([label, val, Icon]) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={14} color={COLORS.textMuted} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: '0.7rem', color: COLORS.textMuted }}>{label}</p>
                        <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: '500', color: COLORS.textDark }}>{val}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Técnicos asignados */}
            {!editando && <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                <Wrench size={14} color={COLORS.textMuted} />
                <p style={{ margin: 0, fontSize: '0.7rem', color: COLORS.textMuted }}>Técnicos Asignados</p>
              </div>
              {!ticket.tecnicos || ticket.tecnicos.length === 0 ? (
                <p style={{ margin: 0, fontSize: '0.85rem', color: COLORS.textMuted }}>Sin asignar</p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {ticket.tecnicos.map(tec => (
                    <div key={tec.id} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: '999px', padding: '0.3rem 0.5rem 0.3rem 0.3rem' }}>
                      <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: avatarColor(tec.nombre), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.6rem', fontWeight: '700' }}>
                        {tec.nombre?.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontSize: '0.8rem', color: COLORS.textDark }}>{tec.nombre}</span>
                      {!esCerrado && isGestor && (
                        <button onClick={() => handleDesasignar(tec.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 0 }} title="Desasignar">
                          <X size={13} color={COLORS.textMuted} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>}
          </div>

          <AdjuntosSection ticketId={id} bloqueado={esCerrado || (isTecnico && !estaAsignado)} />

          {/* Card acciones — solo ADMIN/SUPER_ADMIN */}
          {isGestor && (
            <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '1.25rem' }}>
              <h4 style={{ margin: '0 0 1rem', fontSize: '0.875rem', fontWeight: '700', color: COLORS.textDark }}>Acciones</h4>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div title={!puedeCambiarEstado ? 'El ticket está cerrado' : undefined} style={{ cursor: !puedeCambiarEstado ? 'not-allowed' : 'default' }}>
                  <label style={{ ...lbl, color: !puedeCambiarEstado ? '#cbd5e1' : undefined }}>Cambiar estado</label>
                  <div style={{ display: 'flex', gap: '0.5rem', pointerEvents: !puedeCambiarEstado ? 'none' : 'auto', opacity: !puedeCambiarEstado ? 0.4 : 1 }}>
                    <select value={nuevoEstado} onChange={e => setNuevoEstado(e.target.value)} style={sel} disabled={!puedeCambiarEstado}>
                      <option value="PENDIENTE">Pendiente</option>
                      <option value="ASIGNADO">Asignado</option>
                      <option value="EN_PROGRESO">En progreso</option>
                      <option value="FINALIZADO">Finalizado</option>
                      <option value="CERRADO">Cerrado</option>
                    </select>
                    <Button onClick={handleCambiarEstado} small disabled={!puedeCambiarEstado}>Cambiar</Button>
                  </div>
                </div>
                <div title={!puedeAsignar ? 'El ticket está cerrado' : undefined} style={{ cursor: !puedeAsignar ? 'not-allowed' : 'default' }}>
                  <label style={{ ...lbl, color: !puedeAsignar ? '#cbd5e1' : undefined }}>Asignar técnico</label>
                  <div style={{ display: 'flex', gap: '0.5rem', pointerEvents: !puedeAsignar ? 'none' : 'auto', opacity: !puedeAsignar ? 0.4 : 1 }}>
                    <select value={idTecnico} onChange={e => setIdTecnico(e.target.value)} style={sel} disabled={!puedeAsignar}>
                      <option value="">Seleccionar...</option>
                      {tecnicos.map(t => (
                        <option key={t.id} value={t.id}>{t.nombre}</option>
                      ))}
                    </select>
                    <Button onClick={handleAsignar} small variant="secondary" disabled={!puedeAsignar}>Asignar</Button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {isTecnico && (
            <div style={{ backgroundColor: '#f8fafc', border: `1px solid ${COLORS.border}`, borderRadius: '12px', padding: '1rem', fontSize: '0.82rem', color: COLORS.textMuted, textAlign: 'center' }}>
              Solo administradores pueden modificar el estado o asignar técnicos.
            </div>
          )}
        </div>

        {/* Columna derecha: actividad */}
        <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column', height: 'fit-content' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: COLORS.textDark }}>Actividad</h4>
            <span style={{ backgroundColor: COLORS.primary, color: '#fff', borderRadius: '999px', fontSize: '0.7rem', fontWeight: '700', padding: '2px 8px' }}>
              {comentarios.length} MENSAJES
            </span>
          </div>

          <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '500px', overflowY: 'auto' }}>
            {(() => {
              const items = [
                ...comentarios.map(c => ({ tipo: 'comentario', fecha: parseFechaUTC(c.fechaHora), data: c })),
                ...historial.map(h => ({ tipo: 'historial', fecha: parseFechaUTC(h.fecha), data: h })),
              ].sort((a, b) => a.fecha - b.fecha)

              if (items.length === 0) return (
                <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', textAlign: 'center', margin: '1rem 0' }}>Sin actividad aún.</p>
              )

              return items.map((item) => {
                if (item.tipo === 'historial') {
                  const h = item.data
                  return (
                    <div key={`h-${h.id}`} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Activity size={13} color={COLORS.textMuted} />
                      </div>
                      <div style={{ flex: 1, backgroundColor: '#f8fafc', borderRadius: '8px', padding: '0.5rem 0.75rem', border: `1px solid ${COLORS.border}` }}>
                        <span style={{ fontSize: '0.8rem', color: COLORS.textDark }}>{h.descripcion}</span>
                        <span style={{ fontSize: '0.7rem', color: COLORS.textMuted, marginLeft: '0.5rem' }}>
                          · {h.usuarioNombre} · {formatHora(h.fecha)}
                        </span>
                      </div>
                    </div>
                  )
                }

                const c = item.data
                const esPropio = c.usuario?.email === user?.email
                return (
                  <div key={`c-${c.id}`} style={{ display: 'flex', flexDirection: 'column', alignItems: esPropio ? 'flex-end' : 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
                      <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: avatarColor(c.usuario?.nombre), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.65rem', fontWeight: '700' }}>
                        {c.usuario?.nombre?.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: '600', color: COLORS.textDark }}>{c.usuario?.nombre}</span>
                      <span style={{ fontSize: '0.7rem', color: COLORS.textMuted }}>· {formatHora(c.fechaHora)}</span>
                    </div>
                    <div style={{ backgroundColor: esPropio ? COLORS.primary : '#f1f5f9', color: esPropio ? '#fff' : COLORS.textDark, padding: '0.6rem 0.9rem', borderRadius: esPropio ? '12px 12px 2px 12px' : '12px 12px 12px 2px', fontSize: '0.85rem', maxWidth: '85%', lineHeight: 1.5 }}>
                      {c.comentario}
                    </div>
                  </div>
                )
              })
            })()}
          </div>

          <div style={{ padding: '1rem', borderTop: `1px solid ${COLORS.border}` }}>
            {esCerrado ? (
              <p style={{ margin: 0, fontSize: '0.8rem', color: COLORS.textMuted, textAlign: 'center' }}>
                🔒 Ticket cerrado — no se pueden agregar comentarios
              </p>
            ) : (
              <div title={!puedecomentar ? 'Primero tenés que asignarte al ticket' : undefined} style={{ cursor: !puedecomentar ? 'not-allowed' : 'default' }}>
                <form onSubmit={handleComentario}>
                  <div style={{ display: 'flex', gap: '0.5rem', pointerEvents: !puedecomentar ? 'none' : 'auto', opacity: !puedecomentar ? 0.4 : 1 }}>
                    <input
                      placeholder={puedecomentar ? 'Escribí un comentario...' : 'Asignate al ticket para comentar'}
                      value={nuevoComentario}
                      onChange={e => setNuevoComentario(e.target.value)}
                      disabled={!puedecomentar}
                      style={{ flex: 1, border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '0.6rem 0.75rem', fontSize: '0.875rem', outline: 'none' }}
                    />
                    <button type="submit" disabled={sending || !puedecomentar} style={{ backgroundColor: COLORS.primary, border: 'none', borderRadius: '8px', width: '38px', height: '38px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Send size={16} color="#fff" />
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const lbl = { display: 'block', fontSize: '0.75rem', fontWeight: '500', color: COLORS.textMuted, marginBottom: '0.35rem' }
const sel = { border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '0.5rem 0.75rem', fontSize: '0.85rem', color: COLORS.textDark, outline: 'none' }
const inp = { width: '100%', padding: '0.6rem 0.85rem', border: `1px solid ${COLORS.border}`, borderRadius: '8px', fontSize: '0.875rem', color: COLORS.textDark, outline: 'none', boxSizing: 'border-box' }
