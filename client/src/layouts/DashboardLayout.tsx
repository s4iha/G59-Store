import { Outlet, Navigate } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"
import Sidebar from "../components/Sidebar"
import { SidebarProvider } from "../components/ui/sidebar"

/**
 * Main layout for the dashboard
 * - Wraps all dashboard pages
 * - Provides the sidebar navigation
 * - Renders the current page content via Outlet
 * - Redirects to login if not authenticated
 */
function DashboardLayout() {
  const { isAuthenticated, loading } = useAuth()

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full">
        <Sidebar />
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
      </div>
    </SidebarProvider>
  )
}

export default DashboardLayout
