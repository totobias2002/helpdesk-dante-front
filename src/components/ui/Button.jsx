import { COLORS } from '../../theme'

const variants = {
  primary: {
    backgroundColor: COLORS.primary,
    color: '#fff',
    border: 'none',
  },
  secondary: {
    backgroundColor: '#fff',
    color: COLORS.textDark,
    border: `1px solid ${COLORS.border}`,
  },
  ghost: {
    backgroundColor: 'transparent',
    color: COLORS.textMuted,
    border: 'none',
  },
  danger: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: '1px solid #fecaca',
  },
}

export default function Button({ children, variant = 'primary', onClick, type = 'button', disabled, style = {}, small }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...variants[variant],
        padding: small ? '0.4rem 0.9rem' : '0.65rem 1.25rem',
        borderRadius: '8px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontWeight: '600',
        fontSize: small ? '0.8rem' : '0.875rem',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        opacity: disabled ? 0.6 : 1,
        transition: 'background 0.15s',
        ...style,
      }}
    >
      {children}
    </button>
  )
}
