"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../../client/src/components/ui/card"
import { Input } from "../../../client/src/components/ui/input"
import { Button } from "../../../client/src/components/ui/button"
import { Badge } from "../../../client/src/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "../../../client/src/components/ui/alert"
import { Separator } from "../../../client/src/components/ui/separator"
import { PackageOpen, Truck, Home, AlertCircle } from "lucide-react"

interface OrderStatus {
  status: string
  shipping: string
  delivery: string
}

export default function OrderTracking() {
  const [orderNumber, setOrderNumber] = useState("")
  const [orderStatus, setOrderStatus] = useState<OrderStatus | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleTrackOrder = async () => {
    if (!orderNumber.trim()) {
      setError("Please enter an order number")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`http://localhost/G59/server/api/orders/track_order.php?order_number=${orderNumber}`)
      const data = await response.json()

      if (response.ok) {
        setOrderStatus(data)
      } else {
        setError("Order not found. Please check your order number.")
        setOrderStatus(null)
      }
    } catch (err) {
      setError("An error occurred. Please try again later.")
      setOrderStatus(null)
    } finally {
      setIsLoading(false)
    }
  }

  // Helper function to get status color
  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase()
    if (statusLower.includes("processing")) return "bg-yellow-500"
    if (statusLower.includes("shipped")) return "bg-blue-500"
    if (statusLower.includes("delivered")) return "bg-green-500"
    if (statusLower.includes("cancelled")) return "bg-red-500"
    return "bg-gray-500"
  }

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Track Your Order</CardTitle>
        <CardDescription>Enter your order number to check the current status</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex space-x-2">
          <Input
            type="text"
            placeholder="Enter Order Number"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
          />
          <Button onClick={handleTrackOrder} disabled={isLoading}>
            {isLoading ? "Tracking..." : "Track Order"}
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {orderStatus && (
          <div className="mt-6 space-y-4">
            <Separator />
            <h2 className="text-xl font-semibold">Order Status</h2>

            <div className="grid gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <PackageOpen className="h-5 w-5 text-gray-500" />
                  <span>Status</span>
                </div>
                <Badge className={getStatusColor(orderStatus.status)}>{orderStatus.status}</Badge>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Truck className="h-5 w-5 text-gray-500" />
                  <span>Shipping</span>
                </div>
                <span className="text-sm font-medium">{orderStatus.shipping}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Home className="h-5 w-5 text-gray-500" />
                  <span>Delivery</span>
                </div>
                <span className="text-sm font-medium">{orderStatus.delivery}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="text-sm text-gray-500">
        For any issues with tracking, please contact customer support.
      </CardFooter>
    </Card>
  )
}
