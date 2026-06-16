import { COLORS } from '../../theme'

const COLORS_AVATAR = ['#2563eb', '#7c3aed', '#16a34a', '#ea580c', '#dc2626']

export default function ActiveTechnicians({ tecnicos = [] }) {
  return (
    <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '1rem 1.25rem' }}>
      <h3 style={{ margin: '0 0 1rem', fontSize: '0.95rem', fontWeight: '700', color: COLORS.textDark }}>Técnicos Activos</h3>

      {tecnicos.length === 0 ? (
        <p style={{ color: COLORS.textMuted, fontSize: '0.85rem' }}>Sin técnicos disponibles</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {tecnicos.map((t, i) => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%',
                  backgroundColor: COLORS_AVATAR[i % COLORS_AVATAR.length],
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: '700', fontSize: '0.8rem',
                }}>
                  {t.nombre?.charAt(0).toUpperCase()}
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: '500', color: COLORS.textDark }}>{t.nombre}</p>
              </div>
              <span style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>{t.tickets ?? 0} tickets</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
