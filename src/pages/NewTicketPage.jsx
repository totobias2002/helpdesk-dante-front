import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Info, ChevronRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { createTicket } from '../services/ticketService'
import Button from '../components/ui/Button'
import { COLORS } from '../theme'

export default function NewTicketPage() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    titulo: '', descripcion: '', prioridad: '',
    idCategoria: '', idSucursal: '', idTecnico: '',
  })
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        titulo: form.titulo,
        descripcion: form.descripcion,
        prioridad: form.prioridad || 'MEDIA',
        idSucursal: form.idSucursal ? Number(form.idSucursal) : null,
        idCategoria: form.idCategoria ? Number(form.idCategoria) : null,
      }
      if (isAdmin && form.idTecnico) payload.idTecnico = Number(form.idTecnico)
      await createTicket(payload)
      navigate('/tickets')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '720px' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.25rem', fontSize: '0.8rem', color: COLORS.textMuted }}>
        <span style={{ cursor: 'pointer', color: COLORS.primary }} onClick={() => navigate('/tickets')}>Tickets</span>
        <ChevronRight size={14} />
        <span>Nuevo Ticket</span>
      </div>

      <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: `1px solid ${COLORS.border}` }}>
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: COLORS.textDark }}>Crear Ticket</h2>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
          <div style={{ marginBottom: '1rem', padding: '1rem', border: `1px solid ${COLORS.border}`, borderRadius: '8px' }}>
            <h3 style={{ margin: '0 0 0.25rem', fontSize: '0.9rem', fontWeight: '600', color: COLORS.textDark }}>Detalles de la Incidencia</h3>
            <p style={{ margin: 0, fontSize: '0.8rem', color: COLORS.textMuted }}>Complete todos los campos para que un técnico pueda ser asignado a su caso.</p>
          </div>

          {/* Título */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={lbl}>Título del Ticket</label>
            <input
              required placeholder="Ej: Problemas de conexión en la planta 2"
              value={form.titulo} onChange={e => set('titulo', e.target.value)}
              style={inp}
            />
          </div>

          {/* Descripción */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={lbl}>Descripción Detallada</label>
            <textarea
              required placeholder="Describa el problema lo más detalladamente posible..."
              value={form.descripcion} onChange={e => set('descripcion', e.target.value)}
              rows={5} style={{ ...inp, resize: 'vertical' }}
            />
          </div>

          {/* Prioridad / Categoría / Sucursal */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={lbl}>Prioridad</label>
              <select value={form.prioridad} onChange={e => set('prioridad', e.target.value)} style={inp}>
                <option value="">Seleccionar...</option>
                <option value="BAJA">Baja</option>
                <option value="MEDIA">Media</option>
                <option value="ALTA">Alta</option>
                <option value="URGENTE">Urgente</option>
                <option value="CRITICA">Crítica</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Categoría</label>
              <select value={form.idCategoria} onChange={e => set('idCategoria', e.target.value)} style={inp}>
                <option value="">Seleccionar...</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Sucursal</label>
              <select value={form.idSucursal} onChange={e => set('idSucursal', e.target.value)} style={inp}>
                <option value="">Seleccionar...</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={() => navigate('/tickets')}>Cancelar</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Creando...' : 'Crear Ticket'}</Button>
          </div>
        </form>
      </div>

      {/* Info */}
      <div style={{ marginTop: '1rem', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '1rem', display: 'flex', gap: '0.75rem' }}>
        <Info size={18} color={COLORS.primary} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <p style={{ margin: '0 0 0.25rem', fontWeight: '600', fontSize: '0.85rem', color: COLORS.primary }}>Información de Respuesta</p>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#1e40af' }}>
            El tiempo estimado de respuesta para tickets de prioridad Media es de 24 horas laborables. Si requiere asistencia inmediata, por favor seleccione prioridad Crítica.
          </p>
        </div>
      </div>
    </div>
  )
}

const lbl = { display: 'block', fontSize: '0.8rem', fontWeight: '500', color: COLORS.textDark, marginBottom: '0.4rem' }
const inp = {
  width: '100%', padding: '0.65rem 0.85rem',
  border: `1px solid ${COLORS.border}`, borderRadius: '8px',
  fontSize: '0.875rem', color: COLORS.textDark, outline: 'none', boxSizing: 'border-box',
}
