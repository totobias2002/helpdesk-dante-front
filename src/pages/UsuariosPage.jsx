import { useEffect, useState } from 'react'
import {
  getUsuarios,
  createUsuario,
  updateUsuario,
  deleteUsuario,
} from '../services/usuarioService'

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [editando, setEditando] = useState(null) // usuario obj
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ nombre: '', email: '', password: '', rol: 'TECNICO' })

  const cargar = () => {
    setLoading(true)
    getUsuarios()
      .then(setUsuarios)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    await createUsuario(form)
    setForm({ nombre: '', email: '', password: '', rol: 'TECNICO' })
    setShowForm(false)
    cargar()
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    const { id, ...data } = editando
    await updateUsuario(id, data)
    setEditando(null)
    cargar()
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este usuario?')) return
    await deleteUsuario(id)
    cargar()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ color: '#1e293b' }}>Usuarios</h2>
        <button onClick={() => setShowForm(!showForm)} style={btnPrimary}>
          {showForm ? 'Cancelar' : '+ Nuevo usuario'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} style={{ ...cardStyle, marginBottom: '1.5rem' }}>
          <h3 style={{ marginTop: 0, color: '#1e293b' }}>Crear usuario</h3>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <input required placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} style={inputStyle} />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={inputStyle} />
            <input required type="password" placeholder="Contraseña" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={inputStyle} />
            <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })} style={inputStyle}>
              <option value="TECNICO">Técnico</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <button type="submit" style={{ ...btnPrimary, marginTop: '1rem' }}>Crear</button>
        </form>
      )}

      {editando && (
        <form onSubmit={handleUpdate} style={{ ...cardStyle, marginBottom: '1.5rem', border: '2px solid #3b82f6' }}>
          <h3 style={{ marginTop: 0, color: '#1e293b' }}>Editar usuario #{editando.id}</h3>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <input placeholder="Nombre" value={editando.nombre || ''} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} style={inputStyle} />
            <input type="email" placeholder="Email" value={editando.email || ''} onChange={(e) => setEditando({ ...editando, email: e.target.value })} style={inputStyle} />
            <input type="password" placeholder="Nueva contraseña (opcional)" value={editando.password || ''} onChange={(e) => setEditando({ ...editando, password: e.target.value })} style={inputStyle} />
            <select value={editando.rol || ''} onChange={(e) => setEditando({ ...editando, rol: e.target.value })} style={inputStyle}>
              <option value="TECNICO">Técnico</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="submit" style={btnPrimary}>Guardar</button>
            <button type="button" onClick={() => setEditando(null)} style={btnSecondary}>Cancelar</button>
          </div>
        </form>
      )}

      {loading ? (
        <p style={{ color: '#64748b' }}>Cargando...</p>
      ) : (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                {['ID', 'Nombre', 'Email', 'Rol', ''].map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: '0.5rem', fontSize: '0.75rem', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={td}>{u.id}</td>
                  <td style={td}>{u.nombre}</td>
                  <td style={td}>{u.email}</td>
                  <td style={td}>
                    <span style={{
                      backgroundColor: u.rol === 'ADMIN' ? '#dbeafe' : '#f0fdf4',
                      color: u.rol === 'ADMIN' ? '#1d4ed8' : '#15803d',
                      borderRadius: '9999px',
                      padding: '0.2rem 0.6rem',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                    }}>
                      {u.rol}
                    </span>
                  </td>
                  <td style={{ ...td, textAlign: 'right' }}>
                    <button onClick={() => setEditando({ ...u, password: '' })} style={{ ...btnSecondary, marginRight: '0.5rem', fontSize: '0.75rem', padding: '0.3rem 0.75rem' }}>Editar</button>
                    <button onClick={() => handleDelete(u.id)} style={{ ...btnDanger, fontSize: '0.75rem', padding: '0.3rem 0.75rem' }}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const cardStyle = {
  backgroundColor: '#fff',
  borderRadius: '0.75rem',
  padding: '1.25rem',
  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
}

const td = { padding: '0.75rem 0.5rem', fontSize: '0.875rem', color: '#1e293b' }

const inputStyle = {
  width: '100%',
  padding: '0.6rem 0.75rem',
  border: '1px solid #e2e8f0',
  borderRadius: '0.5rem',
  fontSize: '0.875rem',
  boxSizing: 'border-box',
  color: '#1e293b',
}

const btnPrimary = {
  backgroundColor: '#3b82f6',
  color: '#fff',
  border: 'none',
  borderRadius: '0.5rem',
  padding: '0.6rem 1.25rem',
  cursor: 'pointer',
  fontWeight: '600',
  fontSize: '0.875rem',
}

const btnSecondary = {
  backgroundColor: '#f1f5f9',
  color: '#1e293b',
  border: '1px solid #e2e8f0',
  borderRadius: '0.5rem',
  padding: '0.6rem 1rem',
  cursor: 'pointer',
  fontSize: '0.875rem',
}

const btnDanger = {
  backgroundColor: '#fef2f2',
  color: '#dc2626',
  border: '1px solid #fecaca',
  borderRadius: '0.5rem',
  padding: '0.6rem 1rem',
  cursor: 'pointer',
  fontSize: '0.875rem',
}
