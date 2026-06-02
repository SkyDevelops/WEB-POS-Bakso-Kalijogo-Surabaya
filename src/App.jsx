import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell.jsx'
import AdminShell from './components/AdminShell.jsx'
import QrShell from './components/QrShell.jsx'
import ProtectedAdminRoute from './components/ProtectedAdminRoute.jsx'
import Home from './pages/Home.jsx'
import Menu from './pages/Menu.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderSuccess from './pages/OrderSuccess.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import Orders from './pages/admin/Orders.jsx'
import Cashier from './pages/admin/Cashier.jsx'
import Menus from './pages/admin/Menus.jsx'
import Tables from './pages/admin/Tables.jsx'
import Reports from './pages/admin/Reports.jsx'
import Settings from './pages/admin/Settings.jsx'

const adminPorts = new Set(['5174', '4174'])
const qrPorts = new Set(['5175', '4175'])

function getRootRedirect() {
  if (adminPorts.has(window.location.port)) return '/login'
  if (qrPorts.has(window.location.port)) return '/meja/1'
  return '/'
}

export default function App() {
  if (qrPorts.has(window.location.port)) {
    return (
      <Routes>
        <Route element={<QrShell />}>
          <Route path="/meja/:tableNumber" element={<Menu orderType="dine_in" />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pesanan/:orderCode" element={<OrderSuccess />} />
          <Route path="*" element={<Navigate to="/meja/1" replace />} />
        </Route>
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/meja/:tableNumber" element={<Menu orderType="dine_in" />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/pesanan/:orderCode" element={<OrderSuccess />} />
      </Route>

      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedAdminRoute />}>
        <Route path="/admin" element={<AdminShell />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="cashier" element={<Cashier />} />
          <Route path="menus" element={<Menus />} />
          <Route path="tables" element={<Tables />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={getRootRedirect()} replace />} />
    </Routes>
  )
}
