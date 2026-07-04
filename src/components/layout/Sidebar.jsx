import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Ticket, Settings, User, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { COLORS } from '../../theme'

const navItems = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tickets',    icon: Ticket,          label: 'Tickets' },
  { to: '/usuarios',   icon: ShieldCheck,     label: 'Usuarios' },
  { to: '/catalogos',  icon: Settings,        label: 'Catálogos', adminOnly: true },
]

export default function Sidebar() {
  const { user, isSuperAdmin, isGestor, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside style={{
      width: '220px',
      minWidth: '220px',
      backgroundColor: COLORS.sidebar,
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'sticky',
      top: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '1.5rem 1.25rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{
            width: '34px', height: '34px',
            backgroundColor: COLORS.primary,
            borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Ticket size={18} color="#fff" />
          </div>
          <div>
            <p style={{ margin: 0, color: '#fff', fontWeight: '700', fontSize: '0.95rem', lineHeight: 1.2 }}>SupportFlow</p>
            <p style={{ margin: 0, color: COLORS.sidebarText, fontSize: '0.6rem', letterSpacing: '0.08em' }}>ENTERPRISE HUB</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {navItems.map(({ to, icon: Icon, label, superAdminOnly, adminOnly }) => {
          if (superAdminOnly === true && !isSuperAdmin) return null
          if (adminOnly === true && !isGestor) return null
          return (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.65rem 0.9rem',
                borderRadius: '8px',
                textDecoration: 'none',
                color: isActive ? '#fff' : COLORS.sidebarText,
                backgroundColor: isActive ? COLORS.sidebarActive : 'transparent',
                fontWeight: isActive ? '600' : '400',
                fontSize: '0.875rem',
                transition: 'all 0.15s',
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} color={isActive ? '#fff' : COLORS.sidebarText} />
                  {label}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.65rem 0.9rem', marginBottom: '2px' }}>
          <div style={{
            width: '30px', height: '30px',
            backgroundColor: COLORS.primary,
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.75rem', fontWeight: '700', color: '#fff',
          }}>
            {user?.nombre?.charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ margin: 0, color: '#fff', fontSize: '0.8rem', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.nombre}</p>
            <p style={{ margin: 0, color: COLORS.sidebarText, fontSize: '0.65rem' }}>{user?.rol}</p>
          </div>
        </div>

        <NavLink to="/profile" style={({ isActive }) => ({
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.5rem 0.9rem', borderRadius: '8px', textDecoration: 'none',
          color: COLORS.sidebarText, fontSize: '0.85rem',
          backgroundColor: isActive ? COLORS.sidebarActive : 'transparent',
        })}>
          <User size={16} color={COLORS.sidebarText} /> Profile
        </NavLink>

        <button onClick={handleLogout} style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.5rem 0.9rem', borderRadius: '8px',
          background: 'none', border: 'none', cursor: 'pointer',
          color: COLORS.sidebarText, fontSize: '0.85rem', width: '100%',
        }}>
          <LogOut size={16} color={COLORS.sidebarText} /> Logout
        </button>
      </div>
    </aside>
  )
}
