"use client"

import type React from "react"
import { useState } from "react"
import { toast } from "sonner"
import { GalleryVerticalEnd } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "../hooks/useAuth"
import { useNavigate } from "react-router-dom"

interface LoginFormProps extends React.ComponentPropsWithoutRef<"div"> {
  onLogin?: (email: string, password: string) => Promise<boolean>
  loading?: boolean
  onNavigate?: (path: string) => void
}

export function LoginForm({ className, onLogin, loading = false, onNavigate, ...props }: LoginFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (onLogin) {
      const success = await onLogin(email, password)

      if (success) {
        toast.success("Login successful", {
          description: "Welcome Admin",
        })
        onNavigate?.("/dashboard")
      } else {
        toast.error("Login failed", {
          description: "Invalid email or password",
        })
      }
    }
  }

  return (
    <div className={cn("min-h-screen w-full flex items-center justify-center bg-muted/40 p-4", className)} {...props}>
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <GalleryVerticalEnd className="size-4" />
          </div>
          <span className="font-medium">G59 Admin</span>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Login</CardTitle>
            <CardDescription>Enter your credentials to access the dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@g59.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Button
                      variant="link"
                      className="h-auto p-0 text-xs"
                      onClick={(e) => {
                        e.preventDefault()
                        // Handle forgot password
                      }}
                    >
                      Forgot password?
                    </Button>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full mt-2" disabled={loading}>
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <div className="mt-4 text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Button
            variant="link"
            className="h-auto p-0"
            onClick={() => {
              // This will be handled by the parent component
            }}
          >
            <a href="#/register" className="underline hover:text-primary">
              Sign up here
            </a>
          </Button>
        </div>
        <div className="text-balance text-center text-xs text-muted-foreground mt-4 [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary">
          By logging in, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
        </div>
      </div>
    </div>
  )
}

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  const handleLogin = async (email: string, password: string) => {
    const success = await login(email, password)
    if (success) {
      navigate("/dashboard") // Redirect to the dashboard
    }
    return success
  }

  return <LoginForm onLogin={handleLogin} loading={loading} onNavigate={(path) => navigate(path)} />
}
