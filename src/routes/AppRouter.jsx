import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { ConfirmProvider } from '../context/ConfirmContext'
import PrivateRoute from './PrivateRoute'
import MainLayout from '../components/layout/MainLayout'

import LoginPage        from '../pages/LoginPage'
import DashboardPage    from '../pages/DashboardPage'
import TicketsPage      from '../pages/TicketsPage'
import NewTicketPage    from '../pages/NewTicketPage'
import TicketDetailPage from '../pages/TicketDetailPage'
import UsuariosPage     from '../pages/UsuariosPage'
import CatalogosPage    from '../pages/CatalogosPage'
import ProfilePage      from '../pages/ProfilePage'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
      <ConfirmProvider>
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
            <Route path="tickets/new" element={
              <PrivateRoute adminOnly>
                <NewTicketPage />
              </PrivateRoute>
            } />
            <Route path="tickets/:id" element={<TicketDetailPage />} />
            <Route path="usuarios" element={<UsuariosPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route
              path="catalogos"
              element={
                <PrivateRoute adminOnly>
                  <CatalogosPage />
                </PrivateRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </ConfirmProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
