import { useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Label } from "../components/ui/label"
import { Switch } from "../components/ui/switch"
import { useTheme } from "@/components/theme-provider"

/**
 * Settings page component
 * - Appearance settings
 * - Dark mode toggle
 */

function Settings() {
  /**
   * For dark mode theme
   */
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    // Dark mode listener - listening for theme changes
  }, [theme])

  return (
    <div className="flex flex-col sm:gap-4 sm:py-4">
      {/* Main content */}
      <main className="p-4 sm:px-6 sm:py-0">
        <div className="max-w-2xl">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-muted-foreground">Manage your dashboard preferences</p>
          </div>

          {/* Appearance Settings Card */}
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize the appearance of the dashboard.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-medium">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground">Toggle between light and dark mode.</p>
                </div>
                <Switch 
                  checked={theme === "dark"} 
                  onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default Settings
