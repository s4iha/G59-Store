"use client"

import { Routes, Route, Navigate } from "react-router-dom"
import { Toaster } from "sonner"
import DashboardLayout from "./layouts/DashboardLayout"
import Dashboard from "./pages/Dashboard"
import Products from "./pages/Products"
import Orders from "./pages/Orders"
import Sales from "./pages/Sales"
import Settings from "./pages/Settings"
import Login from "./pages/Login"
import Register from "./pages/Register"
import { AuthProvider} from "./hooks/useAuth"

/**
 * Main application component that handles routing
 * - Public routes: Login, Register
 * - Protected routes: Dashboard, Products, Orders, Sales, Settings
 * - Redirects to login if not authenticated
 */
function App() {
  // Replace with your actual authentication logic
  //const { isAuthenticated } = useAuth()

  return (
    <>
      <AuthProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="orders" element={<Orders />} />
          <Route path="sales" element={<Sales />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Toast notifications */}
      <Toaster position="bottom-right" />
    </AuthProvider>
    </>
  )
}

export default App
