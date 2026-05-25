"use client"

import { createContext, useState, useEffect, type ReactNode, useContext } from "react"
import { useNavigate } from "react-router-dom"

// Define the shape of the user object
interface User {
  id: string
  name: string
  email: string
  role: string
  avatar?: string
}

// Define the shape of the auth context
interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  loading: boolean
}

// Create the auth context
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Auth provider props
interface AuthProviderProps {
  children: ReactNode
}

/**
 * AuthProvider component that manages authentication state
 * - Handles user login/logout
 * - Persists authentication state in localStorage
 * - Provides authentication context to child components
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("g59-user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  

  // Mock login function - replace with actual API call
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setLoading(true);

      const response = await fetch("http://localhost/G59/server/api/auth/login.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        const user = {
          id: data.user.user_id,
          name: data.user.name,
          email: data.user.email,
          role: "admin", // Add role if applicable
          avatar: "/placeholder.svg?height=40&width=40", // Replace with actual avatar if available
        };

        setUser(user);
        localStorage.setItem("g59-user", JSON.stringify(user)); // Persist user in localStorage
        return true;
      } else {
        const error = await response.json();
        console.error("Login failed:", error.message);
        return false;
      }
    } catch (error) {
      console.error("Login error:", error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    setUser(null)
    localStorage.removeItem("g59-user")
    navigate("/login") // Redirect to login page
  }

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    loading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/**
 * Custom hook to use the auth context
 * Usage: const { user, isAuthenticated, login, logout } = useAuth();
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}


