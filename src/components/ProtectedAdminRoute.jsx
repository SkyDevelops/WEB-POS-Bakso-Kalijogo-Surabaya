import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { isAdminLoggedIn } from '../services/adminAuth.js'

export default function ProtectedAdminRoute() {
  const location = useLocation()

  if (!isAdminLoggedIn()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
