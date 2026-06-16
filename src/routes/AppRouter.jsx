import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import PrivateRoute from './PrivateRoute'
import MainLayout from '../components/layout/MainLayout'

import LoginPage        from '../pages/LoginPage'
import DashboardPage    from '../pages/DashboardPage'
import TicketsPage      from '../pages/TicketsPage'
import NewTicketPage    from '../pages/NewTicketPage'
import TicketDetailPage from '../pages/TicketDetailPage'
import UsuariosPage     from '../pages/UsuariosPage'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/"
            element={
              <PrivateRoute>
                <MainLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard"   element={<DashboardPage />} />
            <Route path="tickets"     element={<TicketsPage />} />
            <Route path="tickets/new" element={<NewTicketPage />} />
            <Route path="tickets/:id" element={<TicketDetailPage />} />
            <Route
              path="usuarios"
              element={
                <PrivateRoute adminOnly>
                  <UsuariosPage />
                </PrivateRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
