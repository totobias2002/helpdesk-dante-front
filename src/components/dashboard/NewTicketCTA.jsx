import { useNavigate } from 'react-router-dom'
import { PlusCircle } from 'lucide-react'
import { COLORS } from '../../theme'

export default function NewTicketCTA() {
  const navigate = useNavigate()
  return (
    <div style={{
      backgroundColor: COLORS.primary,
      borderRadius: '12px',
      padding: '1.25rem',
      color: '#fff',
      marginBottom: '1rem',
    }}>
      <h3 style={{ margin: '0 0 0.4rem', fontSize: '1rem', fontWeight: '700' }}>Nuevo Ticket</h3>
      <p style={{ margin: '0 0 1rem', fontSize: '0.8rem', opacity: 0.85 }}>
        Crea una solicitud de soporte rápidamente para tus clientes.
      </p>
      <button
        onClick={() => navigate('/tickets/new')}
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
        <PlusCircle size={16} /> Crear Ahora
      </button>
    </div>
  )
}
