"use client"

import type React from "react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { GalleryVerticalEnd, ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface RegisterFormProps extends React.ComponentPropsWithoutRef<"div"> {
  onRegister?: (name: string, email: string, password: string) => Promise<boolean>
}

export function RegisterForm({ className, onRegister, ...props }: RegisterFormProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Validate inputs
    if (!name.trim()) {
      toast.error("Please enter your name")
      setLoading(false)
      return
    }

    if (!email.trim()) {
      toast.error("Please enter your email")
      setLoading(false)
      return
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters")
      setLoading(false)
      return
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match")
      setLoading(false)
      return
    }

    if (onRegister) {
      const success = await onRegister(name, email, password)

      if (success) {
        toast.success("Registration successful", {
          description: "You can now login with your credentials",
        })
        navigate("/login")
      } else {
        toast.error("Registration failed", {
          description: "Please check your details and try again",
        })
      }
    }
    setLoading(false)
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
            <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
            <CardDescription>Register for an admin account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@g59.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating account..." : "Create Account"}
                </Button>
              </div>
              <div className="mt-4 text-center text-sm">
                Already have an account?{" "}
                <Button
                  variant="link"
                  className="h-auto p-0"
                  onClick={() => navigate("/login")}
                  disabled={loading}
                >
                  Login here
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-4">
          <Button
            variant="ghost"
            className="w-full gap-2"
            onClick={() => navigate("/login")}
            disabled={loading}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  const handleRegister = async (name: string, email: string, password: string) => {
    try {
      const response = await fetch("http://localhost/G59/server/api/auth/register.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      })

      if (response.ok) {
        return true
      } else {
        const error = await response.json()
        console.error("Registration failed:", error.message)
        return false
      }
    } catch (error) {
      console.error("Registration error:", error)
      return false
    }
  }

  return <RegisterForm onRegister={handleRegister} />
}
