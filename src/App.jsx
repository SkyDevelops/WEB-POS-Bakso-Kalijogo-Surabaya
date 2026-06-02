import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell.jsx'
import AdminShell from './components/AdminShell.jsx'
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
import Reports from './pages/admin/Reports.jsx'
import Settings from './pages/admin/Settings.jsx'

const adminPorts = new Set(['5174', '4174'])

function getRootRedirect() {
  return adminPorts.has(window.location.port) ? '/login' : '/'
}

export default function App() {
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
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={getRootRedirect()} replace />} />
    </Routes>
  )
}
