"use client"

import { useLocation, Link } from "react-router-dom"
import { BarChart3, Home, LogOut, Package, Settings, ShoppingCart, User } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "../hooks/useAuth"
import {
  Sidebar as SidebarComponent,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from "./ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import "@fontsource/unifrakturmaguntia";
import { url } from "inspector"

/**
 * Sidebar component for the admin dashboard
 * - Shows navigation menu items
 * - Highlights active menu item
 * - Handles logout functionality
 * - Shows user profile in footer
 */
function Sidebar() {
  const location = useLocation()
  const { user, logout } = useAuth()

  // Handle logout click
  const handleLogout = () => {
    toast.info("Logging out", {
      description: "You have been logged out successfully.",
    })
    logout()
  }

  // Check if a menu item is active
  const isActive = (path: string) => {
    return location.pathname === path
  }

  // Main navigation items
  const mainMenuItems = [
    {
      title: "Dashboard",
      path: "/dashboard",
      icon: Home,
    },
    {
      title: "Products",
      path: "/products",
      icon: Package,
    },
    {
      title: "Orders",
      path: "/orders",
      icon: ShoppingCart,
    },
    {
      title: "Sales",
      path: "/sales",
      icon: BarChart3,
    },
  ]

  // System navigation items
  const systemMenuItems = [
    {
      title: "Settings",
      path: "/settings",
      icon: Settings,
    },
  ]

  return (
    <SidebarComponent className="border-r">
      {/* Sidebar Header */}
      <SidebarHeader className="flex items-center justify-center px-4 py-5">
        <div
          className="text-[80px] font-light"
          style={{
            fontFamily: "'UnifrakturMaguntia', cursive",
          }}
        >
          G59
        </div>
      </SidebarHeader>

      {/* Sidebar Content */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild isActive={isActive(item.path)}>
                    <Link to={item.path}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {systemMenuItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild isActive={isActive(item.path)}>
                    <Link to={item.path}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton onClick={handleLogout}>
                  <LogOut className="size-4" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Sidebar Footer */}
      <SidebarFooter className="p-4">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={user?.avatar || "/placeholder.svg"} alt="User" />
            <AvatarFallback>{user?.name?.substring(0, 2) || "U"}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium">{user?.name || "Guest"}</span>
            <span className="text-xs text-muted-foreground">{user?.email || "guest@example.com"}</span>
          </div>
        </div>
      </SidebarFooter>
    </SidebarComponent>
  )
}

export default Sidebar
