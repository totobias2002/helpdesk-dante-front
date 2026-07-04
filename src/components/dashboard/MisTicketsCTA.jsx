import { useNavigate } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import { COLORS } from '../../theme'

export default function MisTicketsCTA({ tickets = [] }) {
  const navigate = useNavigate()
  const enProgreso = tickets.filter(t => t.estado === 'EN_PROGRESO').length
  const pendientes = tickets.filter(t => t.estado === 'PENDIENTE' || t.estado === 'ASIGNADO').length

  return (
    <div style={{
      backgroundColor: COLORS.primary,
      borderRadius: '12px',
      padding: '1.25rem',
      color: '#fff',
      marginBottom: '1rem',
    }}>
      <h3 style={{ margin: '0 0 0.4rem', fontSize: '1rem', fontWeight: '700' }}>Mis Tickets</h3>
      <p style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', opacity: 0.85 }}>
        Tus tickets asignados actualmente.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
        <div style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.6rem', textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700' }}>{enProgreso}</p>
          <p style={{ margin: 0, fontSize: '0.7rem', opacity: 0.85 }}>En progreso</p>
        </div>
        <div style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.6rem', textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700' }}>{pendientes}</p>
          <p style={{ margin: 0, fontSize: '0.7rem', opacity: 0.85 }}>Pendientes</p>
        </div>
      </div>
      <button
        onClick={() => navigate('/tickets')}
        style={{
          backgroundColor: '#fff',
          color: COLORS.primary,
          border: 'none',
          borderRadius: '8px',
          padding: '0.6rem 1rem',
          fontWeight: '700',
          fontSize: '0.85rem',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          width: '100%',
          justifyContent: 'center',
        }}
      >
        <ClipboardList size={16} /> Ver mis tickets
      </button>
    </div>
  )
}
