import { useNavigate } from 'react-router-dom'
import { PrioridadBadge, EstadoBadge } from '../ui/Badge'
import { COLORS } from '../../theme'
import { formatFecha } from '../../utils/fecha'

export default function TicketRow({ ticket }) {
  const navigate = useNavigate()
  const t = ticket

  return (
    <tr
      onClick={() => navigate(`/tickets/${t.id}`)}
      style={{ borderTop: `1px solid ${COLORS.border}`, cursor: 'pointer' }}
      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
      onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}
    >
      <td style={td}>
        <span style={{ color: COLORS.primary, fontWeight: '600', fontSize: '0.85rem' }}>#{t.id}</span>
      </td>
      <td style={td}>
        <p style={{ margin: 0, fontWeight: '600', fontSize: '0.875rem', color: COLORS.textDark }}>{t.titulo}</p>
        <p style={{ margin: 0, fontSize: '0.75rem', color: COLORS.textMuted }}>{t.categoria || 'Sin categoría'}</p>
      </td>
      <td style={td}><PrioridadBadge prioridad={t.prioridad} /></td>
      <td style={td}><EstadoBadge estado={t.estado} /></td>
      <td style={td}>
        {t.tecnicos && t.tecnicos.length > 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <div style={{ display: 'flex' }}>
              {t.tecnicos.slice(0, 3).map((tec, i) => (
                <div key={tec.id} title={tec.nombre} style={{
                  width: '24px', height: '24px', borderRadius: '50%',
                  backgroundColor: COLORS.primary,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: '0.65rem', fontWeight: '700',
                  border: `2px solid ${COLORS.card}`, marginLeft: i === 0 ? 0 : '-8px',
                }}>
                  {tec.nombre?.charAt(0).toUpperCase()}
                </div>
              ))}
            </div>
            <span style={{ fontSize: '0.8rem', color: COLORS.textDark }}>
              {t.tecnicos.length === 1 ? t.tecnicos[0].nombre : `${t.tecnicos.length} técnicos`}
            </span>
          </div>
        ) : (
          <span style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>Sin asignar</span>
        )}
      </td>
      <td style={td}>
        <span style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>
          {formatFecha(t.fechaCreacion)}
        </span>
      </td>
    </tr>
  )
}

const td = { padding: '0.9rem 1rem' }
