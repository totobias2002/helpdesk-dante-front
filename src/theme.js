// ── Design System: Sistemas de Gestión de Tickets ──────────────────────────
// Primary:   #0052CC  (azul Atlassian)
// Secondary: #003366  (azul oscuro – sidebar)
// Tertiary:  #A33500  (naranja quemado – acentos de alerta)
// Neutral:   #F4F5F7  (fondo general)
// Font:      Inter
// ────────────────────────────────────────────────────────────────────────────

export const COLORS = {
  // Brand
  primary:      '#0052CC',
  primaryDark:  '#0747A6',
  primaryLight: '#4C9AFF',
  secondary:    '#003366',
  secondaryMid: '#0A3D6B',
  tertiary:     '#A33500',
  tertiaryLight:'#D04800',

  // UI
  sidebar:          '#003366',   // Secondary como sidebar
  sidebarBorder:    'rgba(255,255,255,0.08)',
  sidebarText:      '#8BA3BF',
  sidebarActiveText:'#FFFFFF',
  sidebarActive:    '#0052CC',   // Primary como active

  // Backgrounds
  bg:       '#F4F5F7',           // Neutral
  card:     '#FFFFFF',
  bgHover:  '#EBECF0',

  // Text (Atlassian scale)
  textDark:    '#172B4D',
  textMedium:  '#344563',
  textMuted:   '#5E6C84',
  textSubtle:  '#97A0AF',

  // Borders
  border:      '#DFE1E6',
  borderFocus: '#4C9AFF',
}

// ── Prioridad ────────────────────────────────────────────────────────────────
export const prioridadConfig = {
  CRITICA:  { label: 'CRÍTICA',  bg: '#FFEBE6', color: '#BF2600' },
  URGENTE:  { label: 'URGENTE',  bg: '#FFEBE6', color: '#BF2600' },
  ALTA:     { label: 'ALTA',     bg: '#FFF0E6', color: '#A33500' },
  MEDIA:    { label: 'MEDIA',    bg: '#FFF7D6', color: '#974F0C' },
  BAJA:     { label: 'BAJA',     bg: '#E3FCEF', color: '#006644' },
}

// ── Estado ───────────────────────────────────────────────────────────────────
export const estadoConfig = {
  PENDIENTE:   { label: 'PENDIENTE',   bg: '#FFF7D6', color: '#974F0C' },
  ASIGNADO:    { label: 'ASIGNADO',    bg: '#EAE6FF', color: '#403294' },
  EN_PROGRESO: { label: 'EN PROGRESO', bg: '#DEEBFF', color: '#0747A6' },
  FINALIZADO:  { label: 'FINALIZADO',  bg: '#E3FCEF', color: '#006644' },
  CERRADO:     { label: 'CERRADO',     bg: '#EBECF0', color: '#42526E' },
}

// ── Rol ──────────────────────────────────────────────────────────────────────
export const rolConfig = {
  SUPER_ADMIN: { label: 'SUPER ADMIN', bg: '#FFF0E6', color: '#A33500' },
  ADMIN:       { label: 'ADMIN',       bg: '#DEEBFF', color: '#0747A6' },
  TECNICO:     { label: 'TÉCNICO',     bg: '#E3FCEF', color: '#006644' },
}
