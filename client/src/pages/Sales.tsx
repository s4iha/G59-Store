"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { FileDown } from "lucide-react"
import SalesChart from "@/components/dashboard/SalesChart"
import SalesByCategory from "@/components/sales/SalesByCategory"
import { salesService } from "@/services/salesService"
import PageHeader from "@/components/PageHeader"

export interface PageHeaderProps {
  title: string
  description?: string
  onRefresh?: () => void
  children?: React.ReactNode
}

function Sales() {
  const [timePeriod, setTimePeriod] = useState<"week" | "month" | "year">("month")
  const [metrics, setMetrics] = useState({
    total_sales: 0,
    total_orders: 0,
    average_order_value: 0,
  })
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true)
      try {
        const data = await salesService.getSalesMetrics(timePeriod)
        setMetrics(data)
      } catch (error) {
        console.error("Failed to fetch metrics:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchMetrics()
  }, [timePeriod, refreshKey])

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1)
  }

  const handleExport = () => {
    // Implement export functionality
    console.log("Exporting sales data...")
    // This would typically generate a CSV or Excel file
  }

  return (
    <div className="flex flex-col sm:gap-4 sm:py-4">
      <PageHeader
        title="Sales Analytics"
      >
        {/* <Button size="sm" variant="outline" className="h-9 gap-1" onClick={handleExport}>
          <FileDown className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Export</span>
        </Button> */}

      </PageHeader>

      <main className="p-4 sm:px-6 sm:py-0">
        {/* Time period selector */}
        <div className="mb-6">
          <Tabs defaultValue={timePeriod} onValueChange={(value) => setTimePeriod(value as "week" | "month" | "year")}>
            <TabsList>
              <TabsTrigger value="week">This Week</TabsTrigger>
              <TabsTrigger value="month">This Month</TabsTrigger>
              <TabsTrigger value="year">This Year</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* KPI cards */}
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Sales</CardDescription>
              <CardTitle className="text-2xl">
                {loading ? (
                  <div className="h-8 w-24 animate-pulse bg-muted rounded"></div>
                ) : (
                  `₱${metrics.total_sales.toLocaleString()}`
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {timePeriod === "week" ? "Last 7 days" : timePeriod === "month" ? "Last 30 days" : "Year to date"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Average Order Value</CardDescription>
              <CardTitle className="text-2xl">
                {loading ? (
                  <div className="h-8 w-24 animate-pulse bg-muted rounded"></div>
                ) : (
                  `₱${metrics.average_order_value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {timePeriod === "week" ? "Last 7 days" : timePeriod === "month" ? "Last 30 days" : "Year to date"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Orders</CardDescription>
              <CardTitle className="text-2xl">
                {loading ? (
                  <div className="h-8 w-24 animate-pulse bg-muted rounded"></div>
                ) : (
                  metrics.total_orders.toLocaleString()
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {timePeriod === "week" ? "Last 7 days" : timePeriod === "month" ? "Last 30 days" : "Year to date"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Sales Overview</CardTitle>
              <CardDescription>
                {timePeriod === "week" ? "Weekly" : timePeriod === "month" ? "Monthly" : "Yearly"} sales performance
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <SalesChart period={timePeriod} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sales by Category</CardTitle>
              <CardDescription>Distribution of sales by product category</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <SalesByCategory period={timePeriod} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Selling Products</CardTitle>
              <CardDescription>Products with the highest sales volume</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              {/* This would be another chart component */}
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">Coming soon</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default Sales
