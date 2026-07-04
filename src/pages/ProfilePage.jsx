import { useAuth } from '../context/AuthContext'
import { COLORS } from '../theme'
import { User, Mail, ShieldCheck, Camera } from 'lucide-react'

const ROL_LABEL = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Administrador',
  TECNICO: 'Técnico',
}

const ROL_COLOR = {
  SUPER_ADMIN: { bg: '#fef3c7', color: '#92400e' },
  ADMIN:       { bg: '#dbeafe', color: '#1e40af' },
  TECNICO:     { bg: '#d1fae5', color: '#065f46' },
}

export default function ProfilePage() {
  const { user } = useAuth()
  const rolStyle = ROL_COLOR[user?.rol] || { bg: '#f1f5f9', color: '#475569' }
  const inicial = user?.nombre?.charAt(0).toUpperCase()

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>
      <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.25rem', fontWeight: '700', color: COLORS.textDark }}>
        Mi Perfil
      </h2>

      <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>

        {/* Banner + avatar */}
        <div style={{ backgroundColor: COLORS.primary, height: '100px', position: 'relative' }} />
        <div style={{ padding: '0 1.75rem 1.75rem', marginTop: '-48px' }}>
          {/* Avatar */}
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1rem' }}>
            <div style={{
              width: '96px', height: '96px', borderRadius: '50%',
              backgroundColor: '#1e40af',
              border: `4px solid ${COLORS.card}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: '700', color: '#fff',
            }}>
              {inicial}
            </div>
            {/* Botón placeholder para foto futura */}
            <div title="Próximamente: subir foto" style={{
              position: 'absolute', bottom: 4, right: 4,
              width: '26px', height: '26px', borderRadius: '50%',
              backgroundColor: COLORS.primary, border: `2px solid ${COLORS.card}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'not-allowed', opacity: 0.7,
            }}>
              <Camera size={13} color="#fff" />
            </div>
          </div>

          {/* Nombre + rol */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.3rem', fontWeight: '700', color: COLORS.textDark }}>
              {user?.nombre}
            </h3>
            <span style={{
              display: 'inline-block', fontSize: '0.75rem', fontWeight: '600',
              padding: '3px 10px', borderRadius: '999px',
              backgroundColor: rolStyle.bg, color: rolStyle.color,
            }}>
              {ROL_LABEL[user?.rol] || user?.rol}
            </span>
          </div>

          {/* Info fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { icon: User,        label: 'Nombre completo', value: user?.nombre },
              { icon: Mail,        label: 'Email',           value: user?.email },
              { icon: ShieldCheck, label: 'Rol',             value: ROL_LABEL[user?.rol] || user?.rol },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} style={{
                display: 'flex', alignItems: 'center', gap: '0.9rem',
                padding: '0.85rem 1rem',
                backgroundColor: COLORS.bg, borderRadius: '8px',
                border: `1px solid ${COLORS.border}`,
              }}>
                <div style={{
                  width: '34px', height: '34px', borderRadius: '8px',
                  backgroundColor: '#e2e8f0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Icon size={16} color={COLORS.textMuted} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '0.7rem', color: COLORS.textMuted }}>{label}</p>
                  <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '500', color: COLORS.textDark }}>{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
