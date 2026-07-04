import { useEffect, useState } from 'react'
import { Building2, Layers, MapPin, Tag, Trash2, X } from 'lucide-react'
import { getEmpresas, createEmpresa, deleteEmpresa } from '../services/empresaService'
import { getSucursales, createSucursal, deleteSucursal } from '../services/sucursalService'
import { getCategorias, createCategoria, deleteCategoria } from '../services/categoriaService'
import { getGrupos, createGrupo, deleteGrupo, asignarEmpresaAGrupo, quitarEmpresaDeGrupo } from '../services/grupoComercialService'
import Button from '../components/ui/Button'
import { useConfirm } from '../context/ConfirmContext'
import { COLORS } from '../theme'

export default function CatalogosPage() {
  const [empresas, setEmpresas] = useState([])
  const [sucursales, setSucursales] = useState([])
  const [categorias, setCategorias] = useState([])
  const [grupos, setGrupos] = useState([])
  const [loading, setLoading] = useState(true)

  const cargarTodo = () => {
    Promise.all([getEmpresas(), getSucursales(), getCategorias(), getGrupos()])
      .then(([e, s, c, g]) => { setEmpresas(e); setSucursales(s); setCategorias(c); setGrupos(g) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargarTodo() }, [])

  if (loading) return <p style={{ color: COLORS.textMuted }}>Cargando...</p>

  return (
    <div>
      <h2 style={{ margin: '0 0 1.25rem', fontSize: '1.25rem', fontWeight: '700', color: COLORS.textDark }}>Catálogos</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        <EmpresasCard empresas={empresas} onChange={cargarTodo} />
        <CategoriasCard categorias={categorias} onChange={cargarTodo} />
      </div>

      <SucursalesCard sucursales={sucursales} empresas={empresas} onChange={cargarTodo} />

      <div style={{ marginTop: '1.25rem' }}>
        <GruposComercialCard grupos={grupos} empresas={empresas} onChange={cargarTodo} />
      </div>
    </div>
  )
}

// ── Empresas ─────────────────────────────────────────────────────────────────
function EmpresasCard({ empresas, onChange }) {
  const confirm = useConfirm()
  const [nombre, setNombre] = useState('')
  const [saving, setSaving] = useState(false)

  const handleAdd = async e => {
    e.preventDefault()
    if (!nombre.trim()) return
    setSaving(true)
    try {
      await createEmpresa({ nombre })
      setNombre('')
      onChange()
    } catch (err) { console.error(err) } finally { setSaving(false) }
  }

  const handleDelete = async id => {
    if (!await confirm('¿Eliminar esta empresa?')) return
    try { await deleteEmpresa(id); onChange() } catch (err) { console.error(err) }
  }

  return (
    <div style={card}>
      <div style={cardHeader}>
        <Building2 size={16} color={COLORS.primary} />
        <h3 style={cardTitle}>Empresas</h3>
      </div>
      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre de la empresa" style={inp} />
        <Button type="submit" small disabled={saving}>{saving ? '...' : '+ Agregar'}</Button>
      </form>
      <List items={empresas} onDelete={handleDelete} renderLabel={e => e.nombre} empty="Sin empresas." />
    </div>
  )
}

// ── Categorías ───────────────────────────────────────────────────────────────
function CategoriasCard({ categorias, onChange }) {
  const confirm = useConfirm()
  const [nombre, setNombre] = useState('')
  const [saving, setSaving] = useState(false)

  const handleAdd = async e => {
    e.preventDefault()
    if (!nombre.trim()) return
    setSaving(true)
    try {
      await createCategoria({ nombre })
      setNombre('')
      onChange()
    } catch (err) { console.error(err) } finally { setSaving(false) }
  }

  const handleDelete = async id => {
    if (!await confirm('¿Eliminar esta categoría?')) return
    try { await deleteCategoria(id); onChange() } catch (err) { console.error(err) }
  }

  return (
    <div style={card}>
      <div style={cardHeader}>
        <Tag size={16} color={COLORS.primary} />
        <h3 style={cardTitle}>Categorías</h3>
      </div>
      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre de la categoría" style={inp} />
        <Button type="submit" small disabled={saving}>{saving ? '...' : '+ Agregar'}</Button>
      </form>
      <List items={categorias} onDelete={handleDelete} renderLabel={c => c.nombre} empty="Sin categorías." />
    </div>
  )
}

// ── Sucursales ───────────────────────────────────────────────────────────────
function SucursalesCard({ sucursales, empresas, onChange }) {
  const confirm = useConfirm()
  const [form, setForm] = useState({ nombre: '', direccion: '', idEmpresa: '' })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleAdd = async e => {
    e.preventDefault()
    if (!form.nombre.trim() || !form.idEmpresa) return
    setSaving(true)
    try {
      await createSucursal({ ...form, idEmpresa: Number(form.idEmpresa) })
      setForm({ nombre: '', direccion: '', idEmpresa: '' })
      onChange()
    } catch (err) { console.error(err) } finally { setSaving(false) }
  }

  const handleDelete = async id => {
    if (!await confirm('¿Eliminar esta sucursal?')) return
    try { await deleteSucursal(id); onChange() } catch (err) { console.error(err) }
  }

  return (
    <div style={card}>
      <div style={cardHeader}>
        <MapPin size={16} color={COLORS.primary} />
        <h3 style={cardTitle}>Sucursales</h3>
      </div>

      <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <input value={form.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Nombre" style={inp} />
        <input value={form.direccion} onChange={e => set('direccion', e.target.value)} placeholder="Dirección" style={inp} />
        <select value={form.idEmpresa} onChange={e => set('idEmpresa', e.target.value)} style={inp}>
          <option value="">Empresa...</option>
          {empresas.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </select>
        <Button type="submit" small disabled={saving}>{saving ? '...' : '+ Agregar'}</Button>
      </form>

      {sucursales.length === 0 ? (
        <p style={{ color: COLORS.textMuted, fontSize: '0.85rem' }}>Sin sucursales.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
              {['Nombre', 'Dirección', 'Empresa', ''].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sucursales.map(s => (
              <tr key={s.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={td}>{s.nombre}</td>
                <td style={td}>{s.direccion || '-'}</td>
                <td style={td}>{s.empresa?.nombre || '-'}</td>
                <td style={{ ...td, textAlign: 'right' }}>
                  <button onClick={() => handleDelete(s.id)} style={iconBtn}>
                    <Trash2 size={14} color="#dc2626" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

// ── Grupos Comerciales ───────────────────────────────────────────────────────
function GruposComercialCard({ grupos, empresas, onChange }) {
  const confirm = useConfirm()
  const [nombre, setNombre] = useState('')
  const [seleccionadas, setSeleccionadas] = useState(new Set()) // ids seleccionadas al crear
  const [saving, setSaving] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const [addSeleccion, setAddSeleccion] = useState(new Set()) // ids a agregar al grupo expandido
  const [error, setError] = useState('')

  const grupoActualDeEmpresa = (empresaId) =>
    grupos.find(g => g.empresas.some(e => e.id === Number(empresaId)))

  const toggleSeleccion = (id) => {
    setSeleccionadas(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
    setError('')
  }

  const handleAdd = async e => {
    e.preventDefault()
    if (!nombre.trim()) return
    if (seleccionadas.size === 0) { setError('Seleccioná al menos una empresa'); return }
    setError('')

    // Avisar por cada empresa que ya tiene grupo
    for (const id of seleccionadas) {
      const grupoExistente = grupoActualDeEmpresa(id)
      if (grupoExistente) {
        const nombreEmpresa = empresas.find(e => e.id === id)?.nombre
        const ok = await confirm(`"${nombreEmpresa}" ya pertenece a "${grupoExistente.nombre}". ¿Querés reasignarla al nuevo grupo?`)
        if (!ok) return
      }
    }

    setSaving(true)
    try {
      const grupo = await createGrupo(nombre.trim())
      await Promise.all([...seleccionadas].map(id => asignarEmpresaAGrupo(grupo.id, id)))
      setNombre('')
      setSeleccionadas(new Set())
      onChange()
    }
    catch (err) { console.error(err) } finally { setSaving(false) }
  }

  const handleDelete = async id => {
    if (!await confirm('¿Eliminar este grupo comercial? Las empresas quedarán sin grupo.')) return
    try { await deleteGrupo(id); onChange() } catch (err) { console.error(err) }
  }

  const toggleAddSeleccion = (id) => {
    setAddSeleccion(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleAsignarEmpresas = async (grupoId) => {
    if (addSeleccion.size === 0) return
    for (const id of addSeleccion) {
      const grupoExistente = grupoActualDeEmpresa(id)
      if (grupoExistente) {
        const nombreEmpresa = empresas.find(e => e.id === id)?.nombre
        const ok = await confirm(`"${nombreEmpresa}" ya pertenece a "${grupoExistente.nombre}". ¿Querés reasignarla a este grupo?`)
        if (!ok) return
      }
    }
    try {
      await Promise.all([...addSeleccion].map(id => asignarEmpresaAGrupo(grupoId, id)))
      setAddSeleccion(new Set())
      onChange()
    } catch (err) { console.error(err) }
  }

  const handleQuitarEmpresa = async (grupoId, empresaId) => {
    try { await quitarEmpresaDeGrupo(grupoId, empresaId); onChange() }
    catch (err) { console.error(err) }
  }

  // empresas que NO están ya en este grupo (pueden estar en otro, se reasignan)
  const empresasDisponiblesParaGrupo = (grupoId) => {
    const grupoActual = grupos.find(g => g.id === grupoId)
    const idsDelGrupo = grupoActual?.empresas.map(e => e.id) || []
    return empresas.filter(e => !idsDelGrupo.includes(e.id))
  }

  return (
    <div style={card}>
      <div style={cardHeader}>
        <Layers size={16} color={COLORS.primary} />
        <h3 style={cardTitle}>Grupos Comerciales</h3>
      </div>

      <form onSubmit={handleAdd} style={{ marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre del grupo" style={{ ...inp, flex: 1 }} />
          <Button type="submit" small disabled={saving || seleccionadas.size === 0 || !nombre.trim()}>
            {saving ? '...' : `+ Crear${seleccionadas.size > 0 ? ` (${seleccionadas.size})` : ''}`}
          </Button>
        </div>
        {/* Checkboxes de empresas */}
        {empresas.length > 0 && (
          <div style={{ border: `1px solid ${error ? '#fca5a5' : COLORS.border}`, borderRadius: '8px', padding: '0.5rem 0.75rem', backgroundColor: COLORS.bg }}>
            <p style={{ margin: '0 0 0.4rem', fontSize: '0.72rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
              Empresas a incluir <span style={{ color: '#dc2626' }}>*</span>
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {empresas.map(e => {
                const checked = seleccionadas.has(e.id)
                const grupoActual = grupoActualDeEmpresa(e.id)
                return (
                  <label key={e.id} style={{
                    display: 'flex', alignItems: 'center', gap: '0.35rem',
                    padding: '3px 10px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.8rem',
                    border: `1px solid ${checked ? COLORS.primary : COLORS.border}`,
                    backgroundColor: checked ? '#eff6ff' : COLORS.card,
                    color: checked ? COLORS.primary : COLORS.textDark,
                    fontWeight: checked ? '600' : '400',
                    transition: 'all 0.1s',
                  }}>
                    <input type="checkbox" checked={checked} onChange={() => toggleSeleccion(e.id)} style={{ accentColor: COLORS.primary, width: '13px', height: '13px' }} />
                    {e.nombre}
                    {grupoActual && <span style={{ fontSize: '0.68rem', color: COLORS.textMuted }}>({grupoActual.nombre})</span>}
                  </label>
                )
              })}
            </div>
          </div>
        )}
        {error && <p style={{ color: '#dc2626', fontSize: '0.78rem', margin: '0.3rem 0 0' }}>{error}</p>}
      </form>

      {grupos.length === 0 ? (
        <p style={{ color: COLORS.textMuted, fontSize: '0.85rem' }}>Sin grupos.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {grupos.map(g => (
            <div key={g.id} style={{ border: `1px solid ${COLORS.border}`, borderRadius: '8px', overflow: 'hidden' }}>
              {/* Cabecera del grupo */}
              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0.75rem', cursor: 'pointer', backgroundColor: expanded === g.id ? COLORS.bg : 'transparent' }}
                onClick={() => { setExpanded(expanded === g.id ? null : g.id); setAddSeleccion(new Set()) }}
              >
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.textDark }}>
                  {g.nombre}
                  <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '400' }}>
                    {g.empresas.length} empresa{g.empresas.length !== 1 ? 's' : ''}
                  </span>
                </span>
                <button onClick={ev => { ev.stopPropagation(); handleDelete(g.id) }} style={iconBtn}>
                  <Trash2 size={14} color="#dc2626" />
                </button>
              </div>

              {/* Detalle expandido */}
              {expanded === g.id && (
                <div style={{ padding: '0.75rem', borderTop: `1px solid ${COLORS.border}`, backgroundColor: COLORS.bg }}>
                  {/* Empresas del grupo */}
                  <p style={{ margin: '0 0 0.4rem', fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>Empresas</p>
                  {g.empresas.length === 0 ? (
                    <p style={{ fontSize: '0.8rem', color: COLORS.textMuted, margin: '0 0 0.6rem' }}>Sin empresas asignadas.</p>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
                      {g.empresas.map(e => (
                        <span key={e.id} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', backgroundColor: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: '20px', padding: '2px 10px', fontSize: '0.8rem', color: COLORS.textDark }}>
                          {e.nombre}
                          <button onClick={() => handleQuitarEmpresa(g.id, e.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: '0', marginLeft: '2px' }}>
                            <X size={11} color={COLORS.textMuted} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  {/* Agregar empresas (multi-check) */}
                  {empresasDisponiblesParaGrupo(g.id).length > 0 && (
                    <div>
                      <p style={{ margin: '0.5rem 0 0.35rem', fontSize: '0.72rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>Agregar empresas</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.5rem' }}>
                        {empresasDisponiblesParaGrupo(g.id).map(e => {
                          const checked = addSeleccion.has(e.id)
                          const grupoActual = grupoActualDeEmpresa(e.id)
                          return (
                            <label key={e.id} style={{
                              display: 'flex', alignItems: 'center', gap: '0.3rem',
                              padding: '3px 10px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.8rem',
                              border: `1px solid ${checked ? COLORS.primary : COLORS.border}`,
                              backgroundColor: checked ? '#eff6ff' : COLORS.card,
                              color: checked ? COLORS.primary : COLORS.textDark,
                              fontWeight: checked ? '600' : '400',
                            }}>
                              <input type="checkbox" checked={checked} onChange={() => toggleAddSeleccion(e.id)} style={{ accentColor: COLORS.primary, width: '12px', height: '12px' }} />
                              {e.nombre}
                              {grupoActual && <span style={{ fontSize: '0.65rem', color: COLORS.textMuted }}>({grupoActual.nombre})</span>}
                            </label>
                          )
                        })}
                      </div>
                      {addSeleccion.size > 0 && (
                        <Button small onClick={() => handleAsignarEmpresas(g.id)}>
                          + Agregar {addSeleccion.size} empresa{addSeleccion.size !== 1 ? 's' : ''}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Lista genérica con borrar ─────────────────────────────────────────────────
function List({ items, onDelete, renderLabel, empty }) {
  if (items.length === 0) return <p style={{ color: COLORS.textMuted, fontSize: '0.85rem' }}>{empty}</p>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      {items.map(item => (
        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.6rem', borderRadius: '6px', backgroundColor: COLORS.bg }}>
          <span style={{ fontSize: '0.85rem', color: COLORS.textDark }}>{renderLabel(item)}</span>
          <button onClick={() => onDelete(item.id)} style={iconBtn}>
            <Trash2 size={14} color="#dc2626" />
          </button>
        </div>
      ))}
    </div>
  )
}

const card = {
  backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '1.25rem',
}
const cardHeader = { display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }
const cardTitle = { margin: 0, fontSize: '0.95rem', fontWeight: '700', color: COLORS.textDark }
const inp = {
  flex: 1, padding: '0.5rem 0.7rem', border: `1px solid ${COLORS.border}`, borderRadius: '8px',
  fontSize: '0.85rem', color: COLORS.textDark, outline: 'none', boxSizing: 'border-box',
}
const th = { textAlign: 'left', padding: '0.5rem 0.4rem', fontSize: '0.7rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase' }
const td = { padding: '0.6rem 0.4rem', fontSize: '0.85rem', color: COLORS.textDark }
const iconBtn = { background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: '4px' }
