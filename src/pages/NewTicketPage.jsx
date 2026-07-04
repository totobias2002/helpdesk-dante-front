import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Info, ChevronRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { createTicket } from '../services/ticketService'
import { getCategorias } from '../services/categoriaService'
import { getSucursales } from '../services/sucursalService'
import { getEmpresas } from '../services/empresaService'
import { getGrupos } from '../services/grupoComercialService'
import Button from '../components/ui/Button'
import { COLORS } from '../theme'

export default function NewTicketPage() {
  const { isGestor } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    titulo: '', descripcion: '', prioridad: '',
    idCategoria: '', idSucursal: '', idTecnico: '',
  })
  const [loading, setLoading] = useState(false)
  const [categorias, setCategorias] = useState([])
  const [sucursales, setSucursales] = useState([])
  const [empresas, setEmpresas] = useState([])
  const [grupos, setGrupos] = useState([])
  const [empresaId, setEmpresaId] = useState('')

  useEffect(() => {
    getCategorias().then(setCategorias).catch(console.error)
    getSucursales().then(setSucursales).catch(console.error)
    getEmpresas().then(setEmpresas).catch(console.error)
    getGrupos().then(setGrupos).catch(console.error)
  }, [])

  const grupoDeEmpresa = empresaId
    ? grupos.find(g => g.empresas.some(e => e.id === Number(empresaId)))
    : null

  const sucursalesFiltradas = empresaId
    ? sucursales.filter(s => String(s.empresa?.id) === empresaId)
    : sucursales

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.titulo.trim() || !form.descripcion.trim() || !form.prioridad || !form.idCategoria || !form.idSucursal) {
      return
    }
    setLoading(true)
    try {
      const payload = {
        titulo: form.titulo,
        descripcion: form.descripcion,
        prioridad: form.prioridad,
        idSucursal: Number(form.idSucursal),
        idCategoria: Number(form.idCategoria),
      }
      if (isGestor && form.idTecnico) payload.idTecnico = Number(form.idTecnico)
      const ticket = await createTicket(payload)
      navigate(`/tickets/${ticket.id}`)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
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
            <p style={{ margin: 0, fontSize: '0.8rem', color: COLORS.textMuted }}>Complete todos los campos para que un tecnico pueda ser asignado a su caso.</p>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={lbl}>Titulo del Ticket *</label>
            <input
              required maxLength={100} placeholder="Ej: Problemas de conexion en la planta 2"
              value={form.titulo} onChange={e => set('titulo', e.target.value)}
              style={inp}
            />
            <p style={charCount}>{form.titulo.length}/100</p>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={lbl}>Descripcion Detallada *</label>
            <textarea
              required maxLength={500} placeholder="Describa el problema lo mas detalladamente posible..."
              value={form.descripcion} onChange={e => set('descripcion', e.target.value)}
              rows={5} style={{ ...inp, resize: 'vertical' }}
            />
            <p style={charCount}>{form.descripcion.length}/500</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={lbl}>Empresa *</label>
              <select
                required
                value={empresaId}
                onChange={e => { setEmpresaId(e.target.value); set('idSucursal', '') }}
                style={inp}
              >
                <option value="">Seleccionar...</option>
                {empresas.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
              </select>
              {grupoDeEmpresa && (
                <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ fontSize: '0.72rem', color: COLORS.textMuted }}>Grupo:</span>
                  <span style={{
                    display: 'inline-block', padding: '2px 10px', borderRadius: '20px',
                    backgroundColor: '#ede9fe', color: '#5b21b6',
                    fontSize: '0.75rem', fontWeight: '600',
                  }}>
                    {grupoDeEmpresa.nombre}
                  </span>
                </div>
              )}
              {empresaId && !grupoDeEmpresa && (
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.72rem', color: COLORS.textMuted }}>Sin grupo comercial asignado</p>
              )}
            </div>
            <div>
              <label style={lbl}>Sucursal *</label>
              <select
                required
                value={form.idSucursal}
                onChange={e => set('idSucursal', e.target.value)}
                disabled={!empresaId}
                style={{ ...inp, opacity: empresaId ? 1 : 0.5 }}
              >
                <option value="">{empresaId ? 'Seleccionar...' : 'Primero elegi una empresa'}</option>
                {sucursalesFiltradas.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={lbl}>Prioridad *</label>
              <select required value={form.prioridad} onChange={e => set('prioridad', e.target.value)} style={inp}>
                <option value="">Seleccionar...</option>
                <option value="BAJA">Baja</option>
                <option value="MEDIA">Media</option>
                <option value="ALTA">Alta</option>
                <option value="URGENTE">Urgente</option>
              </select>
            </div>
            <div>
              <label style={lbl}>Categoria *</label>
              <select required value={form.idCategoria} onChange={e => set('idCategoria', e.target.value)} style={inp}>
                <option value="">Seleccionar...</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={() => navigate('/tickets')}>Cancelar</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Creando...' : 'Crear Ticket'}</Button>
          </div>
        </form>
      </div>

      <div style={{ marginTop: '1rem', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '1rem', display: 'flex', gap: '0.75rem' }}>
        <Info size={18} color={COLORS.primary} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <p style={{ margin: '0 0 0.25rem', fontWeight: '600', fontSize: '0.85rem', color: COLORS.primary }}>Informacion de Respuesta</p>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#1e40af' }}>
            El tiempo estimado de respuesta para tickets de prioridad Media es de 24 horas laborables. Si requiere asistencia inmediata, por favor seleccione prioridad Critica.
          </p>
        </div>
      </div>
    </div>
  )
}

const lbl = { display: 'block', fontSize: '0.8rem', fontWeight: '500', color: COLORS.textDark, marginBottom: '0.4rem' }
const charCount = { margin: '0.3rem 0 0', fontSize: '0.7rem', color: COLORS.textMuted, textAlign: 'right' }
const inp = {
  width: '100%', padding: '0.65rem 0.85rem',
  border: `1px solid ${COLORS.border}`, borderRadius: '8px',
  fontSize: '0.875rem', color: COLORS.textDark, outline: 'none', boxSizing: 'border-box',
}
