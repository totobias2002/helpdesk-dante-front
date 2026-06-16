import { useEffect, useState } from 'react'
import StatsRow from '../components/dashboard/StatsRow'
import RecentTickets from '../components/dashboard/RecentTickets'
import NewTicketCTA from '../components/dashboard/NewTicketCTA'
import ActiveTechnicians from '../components/dashboard/ActiveTechnicians'
import { getTickets } from '../services/ticketService'
import { getUsuarios } from '../services/usuarioService'

export default function DashboardPage() {
  const [tickets, setTickets] = useState([])
  const [tecnicos, setTecnicos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getTickets(), getUsuarios()])
      .then(([t, u]) => {
        setTickets(t)
        const tecnicosList = u.filter(u => u.rol === 'TECNICO').map(u => ({
          ...u,
          tickets: t.filter(tk => tk.tecnico?.id === u.id).length,
        }))
        setTecnicos(tecnicosList)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p style={{ color: '#64748b' }}>Cargando...</p>

  return (
    <div>
      <StatsRow tickets={tickets} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1.5rem', alignItems: 'start' }}>
        <RecentTickets tickets={tickets} />

        <div>
          <NewTicketCTA />
          <ActiveTechnicians tecnicos={tecnicos} />
        </div>
      </div>
    </div>
  )
}
