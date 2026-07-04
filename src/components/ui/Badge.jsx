import { prioridadConfig, estadoConfig, rolConfig } from '../../theme'

const badgeStyle = (bg, color) => ({
  backgroundColor: bg,
  color,
  padding: '3px 10px',
  borderRadius: '4px',
  fontSize: '0.65rem',
  fontWeight: '700',
  letterSpacing: '0.06em',
  whiteSpace: 'nowrap',
  display: 'inline-block',
})

export function PrioridadBadge({ prioridad }) {
  const cfg = prioridadConfig[prioridad] || { label: prioridad, bg: '#f1f5f9', color: '#475569' }
  return <span style={badgeStyle(cfg.bg, cfg.color)}>{cfg.label}</span>
}

export function EstadoBadge({ estado }) {
  const cfg = estadoConfig[estado] || { label: estado, bg: '#f1f5f9', color: '#475569' }
  return <span style={badgeStyle(cfg.bg, cfg.color)}>{cfg.label}</span>
}

export function RolBadge({ rol }) {
  const cfg = rolConfig[rol] || { label: rol, bg: '#f1f5f9', color: '#475569' }
  return <span style={badgeStyle(cfg.bg, cfg.color)}>{cfg.label}</span>
}
