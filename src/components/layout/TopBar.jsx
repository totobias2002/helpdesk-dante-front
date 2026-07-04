import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Search, Bell, HelpCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { COLORS } from '../../theme'

const pageTitles = {
  '/dashboard': 'Panel Principal',
  '/tickets':   'Tickets',
  '/tickets/new': 'Crear Nuevo Ticket',
  '/usuarios':  'Usuarios',
  '/tecnicos':  'Técnicos',
  '/clientes':  'Clientes',
  '/settings':  'Configuración',
  '/profile':   'Mi Perfil',
}

export default function TopBar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const handleSearch = e => {
    if (e.key === 'Enter') {
      if (query.trim()) {
        navigate(`/tickets?q=${encodeURIComponent(query.trim())}`)
      } else {
        navigate('/tickets')
      }
    }
  }

  const title = pageTitles[pathname] || (pathname.startsWith('/tickets/') ? 'Detalle de Ticket' : 'Panel')

  return (
    <header style={{
      backgroundColor: COLORS.card,
      borderBottom: `1px solid ${COLORS.border}`,
      padding: '0 1.5rem',
      height: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 10,
    }}>
      {/* Title */}
      <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: COLORS.textDark }}>
        {title}
      </h2>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Search */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          backgroundColor: COLORS.bg, border: `1px solid ${COLORS.border}`,
          borderRadius: '8px', padding: '0.45rem 0.9rem',
        }}>
          <Search size={15} color={COLORS.textMuted} />
          <input
            placeholder="Buscar tickets..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleSearch}
            style={{
              border: 'none', background: 'transparent', outline: 'none',
              fontSize: '0.85rem', color: COLORS.textDark, width: '200px',
            }}
          />
        </div>

        {/* Icons */}
        <button style={iconBtn}><Bell size={18} color={COLORS.textMuted} /></button>
        <button style={iconBtn}><HelpCircle size={18} color={COLORS.textMuted} /></button>

        {/* Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: '600', color: COLORS.textDark }}>{user?.nombre}</p>
            <p style={{ margin: 0, fontSize: '0.65rem', color: COLORS.textMuted }}>{user?.rol}</p>
          </div>
          <div style={{
            width: '34px', height: '34px',
            backgroundColor: COLORS.primary,
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: '700', fontSize: '0.85rem',
          }}>
            {user?.nombre?.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  )
}

const iconBtn = {
  background: 'none', border: 'none', cursor: 'pointer',
  padding: '0.4rem', borderRadius: '8px',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
}
