import { COLORS } from '../../theme'

export default function StatCard({ icon, label, value, change, changePositive = true }) {
  return (
    <div style={{
      backgroundColor: COLORS.card,
      borderRadius: '12px',
      padding: '1.25rem 1.5rem',
      flex: 1,
      minWidth: '140px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      border: `1px solid ${COLORS.border}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '1.25rem' }}>{icon}</span>
        {change !== undefined && (
          <span style={{
            fontSize: '0.7rem',
            fontWeight: '600',
            color: changePositive ? '#16a34a' : '#dc2626',
            backgroundColor: changePositive ? '#dcfce7' : '#fee2e2',
            padding: '2px 6px',
            borderRadius: '999px',
          }}>
            {changePositive ? '+' : ''}{change}%
          </span>
        )}
      </div>
      <p style={{ margin: 0, fontSize: '0.7rem', color: COLORS.textMuted, fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </p>
      <p style={{ margin: '0.25rem 0 0', fontSize: '2rem', fontWeight: '700', color: COLORS.textDark, lineHeight: 1 }}>
        {value}
      </p>
    </div>
  )
}
