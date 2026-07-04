import { useNavigate } from 'react-router-dom'
import { PrioridadBadge, EstadoBadge } from '../ui/Badge'
import { COLORS } from '../../theme'
import { useAuth } from '../../context/AuthContext'

const CERRADOS = ['CERRADO', 'FINALIZADO']

export default function RecentTickets({ tickets = [] }) {
  const navigate = useNavigate()
  const { user, isTecnico } = useAuth()

  const base = isTecnico
    ? tickets.filter(t => t.tecnicos?.some(tec => tec.email === user?.email))
    : tickets

  const recientes = [...base]
    .filter(t => !CERRADOS.includes(t.estado))
    .sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion))
    .slice(0, 5)

  const titulo = isTecnico ? 'Mis Tickets Activos' : 'Tickets Recientes'

  return (
    <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem', borderBottom: `1px solid ${COLORS.border}` }}>
        <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: COLORS.textDark }}>{titulo}</h3>
        <button
          onClick={() => navigate('/tickets')}
          style={{ background: 'none', border: 'none', color: COLORS.primary, fontSize: '0.8rem', cursor: 'pointer', fontWeight: '600' }}
        >
          Ver todos →
        </button>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#f8fafc' }}>
            {['ID', 'Título', 'Prioridad', 'Estado', 'Fecha'].map(h => (
              <th key={h} style={{ padding: '0.6rem 1.25rem', textAlign: 'left', fontSize: '0.7rem', color: COLORS.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {recientes.length === 0 ? (
            <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: COLORS.textMuted, fontSize: '0.875rem' }}>Sin tickets recientes</td></tr>
          ) : recientes.map(t => (
            <tr
              key={t.id}
              onClick={() => navigate(`/tickets/${t.id}`)}
              style={{ borderTop: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}
            >
              <td style={td}><span style={{ color: COLORS.textMuted, fontSize: '0.8rem' }}>#{t.id}</span></td>
              <td style={td}>
                <p style={{ margin: 0, fontWeight: '600', fontSize: '0.875rem', color: COLORS.textDark }}>{t.titulo}</p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: COLORS.textMuted }}>
                  {t.usuarioCreador?.nombre && `Por ${t.usuarioCreador.nombre}`}
                </p>
              </td>
              <td style={td}><PrioridadBadge prioridad={t.prioridad} /></td>
              <td style={td}><EstadoBadge estado={t.estado} /></td>
              <td style={td}><span style={{ fontSize: '0.78rem', color: COLORS.textMuted }}>{t.fechaCreacion ? new Date(t.fechaCreacion).toLocaleDateString('es-AR') : '-'}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const td = { padding: '0.9rem 1.25rem' }
