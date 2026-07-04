import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pencil, Trash2, ShieldCheck, TicketCheck, X } from 'lucide-react'
import {
  getUsuarios,
  createUsuario,
  updateUsuario,
  deleteUsuario,
} from '../services/usuarioService'
import { getGrupos, asignarGrupoATecnico, quitarGrupoATecnico } from '../services/grupoComercialService'
import { useConfirm } from '../context/ConfirmContext'
import { useAuth } from '../context/AuthContext'
import { RolBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { COLORS } from '../theme'

const AVATAR_COLORS = ['#0052CC', '#7c3aed', '#16a34a', '#A33500', '#0747A6']
const avatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]

const FORM_VACIO = { nombre: '', email: '', password: '', rol: 'TECNICO', grupoId: '' }

export default function UsuariosPage() {
  const confirm = useConfirm()
  const { isSuperAdmin, isTecnico } = useAuth()
  const navigate = useNavigate()
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [editando, setEditando] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(FORM_VACIO)
  const [saving, setSaving] = useState(false)
  const [grupos, setGrupos] = useState([])

  const cargar = () => {
    setLoading(true)
    Promise.all([getUsuarios(), getGrupos()])
      .then(([u, g]) => { setUsuarios(u); setGrupos(g) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { grupoId, ...userData } = form
      const nuevoUsuario = await createUsuario(userData)
      if (grupoId && userData.rol === 'TECNICO') {
        await asignarGrupoATecnico(Number(grupoId), nuevoUsuario.id)
      }
      setForm(FORM_VACIO)
      setShowForm(false)
      cargar()
    } catch (err) { console.error(err) } finally { setSaving(false) }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { id, ...data } = editando
      if (!data.password) delete data.password
      await updateUsuario(id, data)
      setEditando(null)
      cargar()
    } catch (err) { console.error(err) } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!await confirm('Eliminar este usuario?')) return
    await deleteUsuario(id)
    cargar()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: COLORS.textDark }}>Usuarios</h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: COLORS.textMuted }}>
            Gestion de administradores y tecnicos del sistema
          </p>
        </div>
        {isSuperAdmin && (
          <Button onClick={() => { setShowForm(!showForm); setEditando(null) }}>
            {showForm ? 'Cancelar' : '+ Nuevo Usuario'}
          </Button>
        )}
      </div>

      {isSuperAdmin && showForm && (
        <form onSubmit={handleCreate} style={{ ...card, marginBottom: '1.25rem' }}>
          <h3 style={cardTitle}>Crear usuario</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <input required placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} style={inp} />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={inp} />
            <input required type="password" placeholder="Contrasena" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value, grupoId: '' })} style={inp} />
            <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value, grupoId: '' })} style={inp}>
              <option value="TECNICO">Tecnico</option>
              <option value="ADMIN">Admin</option>
            </select>
            {form.rol === 'TECNICO' && grupos.length > 0 && (
              <select
                value={form.grupoId}
                onChange={(e) => setForm({ ...form, grupoId: e.target.value })}
                style={{ ...inp, gridColumn: '1 / -1' }}
              >
                <option value="">Grupo comercial (opcional)</option>
                {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
              </select>
            )}
          </div>
          <div style={{ marginTop: '1rem' }}>
            <Button type="submit" disabled={saving}>{saving ? 'Creando...' : 'Crear Usuario'}</Button>
          </div>
        </form>
      )}

      {isSuperAdmin && editando && (
        <form onSubmit={handleUpdate} style={{ ...card, marginBottom: '1.25rem', border: `1px solid ${COLORS.primary}` }}>
          <h3 style={cardTitle}>Editar usuario #{editando.id}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <input placeholder="Nombre" value={editando.nombre || ''} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} style={inp} />
            <input type="email" placeholder="Email" value={editando.email || ''} onChange={(e) => setEditando({ ...editando, email: e.target.value })} style={inp} />
            <input type="password" placeholder="Nueva contrasena (opcional)" value={editando.password || ''} onChange={(e) => setEditando({ ...editando, password: e.target.value })} style={inp} />
            <select value={editando.rol || ''} onChange={(e) => setEditando({ ...editando, rol: e.target.value })} style={inp}>
              <option value="TECNICO">Tecnico</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem' }}>
            <Button type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</Button>
            <Button type="button" variant="secondary" onClick={() => setEditando(null)}>Cancelar</Button>
          </div>
        </form>
      )}

      {loading ? (
        <p style={{ color: COLORS.textMuted }}>Cargando...</p>
      ) : (
        <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: COLORS.bg }}>
                {['Usuario', 'Email', ...(isTecnico ? [] : ['Rol']), ...(isSuperAdmin ? ['Grupos Comerciales', ''] : [])].map((h) => (
                  <th key={h} style={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr
                  key={u.id}
                  style={{ borderTop: `1px solid ${COLORS.border}`, cursor: !isTecnico ? 'pointer' : 'default', transition: 'background 0.1s' }}
                  onMouseEnter={e => { if (!isTecnico) e.currentTarget.style.backgroundColor = '#f8fafc' }}
                  onMouseLeave={e => { e.currentTarget.style.backgroundColor = '' }}
                  onClick={() => { if (!isTecnico) navigate('/tickets?usuario=' + encodeURIComponent(u.email) + '&nombre=' + encodeURIComponent(u.nombre) + '&rol=' + u.rol) }}
                >
                  <td style={td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{
                        width: '30px', height: '30px', borderRadius: '50%',
                        backgroundColor: avatarColor(u.nombre),
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontSize: '0.75rem', fontWeight: '700', flexShrink: 0,
                      }}>
                        {u.nombre && u.nombre.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: '600', color: COLORS.textDark }}>{u.nombre}</span>
                      {!isTecnico && u.rol === 'SUPER_ADMIN' && <ShieldCheck size={14} color={COLORS.tertiary} />}
                    </div>
                  </td>
                  <td style={{ ...td, color: COLORS.textMuted }}>{u.email}</td>
                  {!isTecnico && <td style={td}><RolBadge rol={u.rol} /></td>}
                  {isSuperAdmin && (
                    <td style={td} onClick={e => e.stopPropagation()}>
                      {u.rol === 'TECNICO' && (
                        <GruposTecnicoCell usuario={u} grupos={grupos} onChanged={cargar} />
                      )}
                    </td>
                  )}
                  {isSuperAdmin && (
                    <td style={{ ...td, textAlign: 'right', whiteSpace: 'nowrap' }} onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => navigate('/tickets?usuario=' + encodeURIComponent(u.email) + '&nombre=' + encodeURIComponent(u.nombre) + '&rol=' + u.rol)}
                        style={iconBtn}
                        title="Ver tickets"
                      >
                        <TicketCheck size={15} color={COLORS.primary} />
                      </button>
                      <button onClick={() => { setEditando({ ...u, password: '' }); setShowForm(false) }} style={iconBtn} title="Editar">
                        <Pencil size={15} color={COLORS.textMuted} />
                      </button>
                      <button onClick={() => handleDelete(u.id)} style={iconBtn} title="Eliminar">
                        <Trash2 size={15} color="#dc2626" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function GruposTecnicoCell({ usuario, grupos, onChanged }) {
  const [addId, setAddId] = useState('')
  const asignados = usuario.gruposComerciales || []
  const asignadosIds = asignados.map(g => g.id)
  const disponibles = grupos.filter(g => !asignadosIds.includes(g.id))

  const handleAsignar = async () => {
    if (!addId) return
    try { await asignarGrupoATecnico(Number(addId), usuario.id); setAddId(''); onChanged() }
    catch (err) { console.error(err) }
  }

  const handleQuitar = async (grupoId) => {
    try { await quitarGrupoATecnico(grupoId, usuario.id); onChanged() }
    catch (err) { console.error(err) }
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', alignItems: 'center' }}>
      {asignados.map(g => (
        <span key={g.id} style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          backgroundColor: '#ede9fe', color: '#5b21b6',
          borderRadius: '20px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: '600'
        }}>
          {g.nombre}
          <button onClick={() => handleQuitar(g.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 0, lineHeight: 1 }}>
            <X size={10} color="#7c3aed" />
          </button>
        </span>
      ))}
      {disponibles.length > 0 && (
        <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
          <select value={addId} onChange={e => setAddId(e.target.value)}
            style={{ padding: '2px 6px', border: `1px solid ${COLORS.border}`, borderRadius: '6px', fontSize: '0.75rem', color: COLORS.textMuted, outline: 'none' }}>
            <option value="">+ Grupo</option>
            {disponibles.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
          </select>
          {addId && <button onClick={handleAsignar} style={{ fontSize: '0.7rem', padding: '2px 8px', backgroundColor: COLORS.primary, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>OK</button>}
        </div>
      )}
    </div>
  )
}

const card = {
  backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '1.25rem',
}
const cardTitle = { margin: '0 0 0.9rem', fontSize: '0.95rem', fontWeight: '700', color: COLORS.textDark }
const th = { textAlign: 'left', padding: '0.75rem 1rem', fontSize: '0.7rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }
const td = { padding: '0.75rem 1rem', fontSize: '0.85rem' }
const inp = {
  width: '100%', padding: '0.6rem 0.75rem',
  border: `1px solid ${COLORS.border}`, borderRadius: '8px',
  fontSize: '0.875rem', color: COLORS.textDark, outline: 'none', boxSizing: 'border-box',
}
const iconBtn = { background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', padding: '6px', marginLeft: '2px' }
