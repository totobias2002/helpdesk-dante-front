import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Ticket } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { login as loginService } from '../services/authService'
import { COLORS } from '../theme'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await loginService(form.email, form.password)
      login(data)
      navigate('/dashboard')
    } catch {
      setError('Email o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: COLORS.secondary,
    }}>
      <div style={{
        backgroundColor: '#fff', borderRadius: '16px',
        padding: '2.5rem', width: '100%', maxWidth: '380px',
        border: '1px dashed #cbd5e1',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{
            width: '44px', height: '44px', backgroundColor: COLORS.primary,
            borderRadius: '10px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '0.75rem',
          }}>
            <Ticket size={22} color="#fff" />
          </div>
          <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700', color: COLORS.textDark }}>SupportFlow</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: COLORS.textMuted }}>Enterprise Hub Login</p>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fee2e2', border: '1px solid #fecaca',
            color: '#dc2626', padding: '0.75rem', borderRadius: '8px',
            marginBottom: '1rem', fontSize: '0.85rem', textAlign: 'center',
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Correo electrónico</label>
            <div style={inputWrap}>
              <Mail size={16} color={COLORS.textMuted} />
              <input
                type="email" name="email" value={form.email}
                onChange={handleChange} required
                placeholder="nombre@empresa.com"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Contraseña</label>
            <div style={inputWrap}>
              <Lock size={16} color={COLORS.textMuted} />
              <input
                type={showPass ? 'text' : 'password'} name="password"
                value={form.password} onChange={handleChange} required
                placeholder="••••••••" style={{ ...inputStyle, flex: 1 }}
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                {showPass ? <EyeOff size={16} color={COLORS.textMuted} /> : <Eye size={16} color={COLORS.textMuted} />}
              </button>
            </div>
          </div>

          {/* Remember / forgot */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: COLORS.textMuted, cursor: 'pointer' }}>
              <input type="checkbox" /> Recordarme
            </label>
            <button type="button" style={{ background: 'none', border: 'none', color: COLORS.primary, fontSize: '0.8rem', cursor: 'pointer', fontWeight: '500' }}>
              ¿Olvidó su contraseña?
            </button>
          </div>

          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', backgroundColor: COLORS.primary, color: '#fff',
              border: 'none', borderRadius: '8px', padding: '0.8rem',
              fontWeight: '700', fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            }}
          >
            {loading ? 'Iniciando...' : 'Iniciar Sesión →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.8rem', color: COLORS.textMuted }}>
          ¿No tiene una cuenta?{' '}
          <span style={{ color: COLORS.primary, fontWeight: '600', cursor: 'pointer' }}>Contacte con soporte</span>
        </p>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.7rem', color: '#cbd5e1', borderTop: `1px solid ${COLORS.border}`, paddingTop: '1rem' }}>
          🔒 Sistemas Operativos &nbsp;·&nbsp; v5.4.0-enterprise
        </p>
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: '0.8rem', fontWeight: '500', color: '#374151', marginBottom: '0.4rem' }
const inputWrap = {
  display: 'flex', alignItems: 'center', gap: '0.5rem',
  border: '1px solid #d1d5db', borderRadius: '8px', padding: '0.6rem 0.75rem',
  backgroundColor: '#fff',
}
const inputStyle = {
  border: 'none', outline: 'none', flex: 1,
  fontSize: '0.875rem', color: '#0f172a', backgroundColor: 'transparent',
}
