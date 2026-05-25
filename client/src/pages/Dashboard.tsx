"use client"

import { useState, useEffect, useCallback } from "react"
import { FileDown } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import OrderDetails from "@/components/dashboard/OrderDetails"
import SalesChart from "@/components/dashboard/SalesChart"
import PageHeader from "@/components/PageHeader"
import RealtimeIndicator from "@/components/dashboard/RealtimeIndicator"
import { salesService, type SalesData, type SalesByCategory } from "@/services/salesService"

/**
 * Dashboard page component
 * - Shows key metrics and KPIs
 * - Recent orders table
 * - Sales charts
 * - Order details panel
 * - Real-time data updates
 */

function Dashboard() {
  // State for time period filter
  const [timePeriod, setTimePeriod] = useState<"week" | "month" | "year">("month")
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [salesByCategory, setSalesByCategory] = useState<SalesByCategory[]>([])
  const [kpiData, setKpiData] = useState({
    weeklyRevenue: 0,
    monthlyRevenue: 0,
    totalOrders: 0,
    conversionRate: 0,
    salesChange: '0',
    ordersChange: '0',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(30) // seconds

  // Function to fetch all dashboard data
  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch sales metrics for the selected time period
      const metrics = await salesService.getSalesMetrics(timePeriod);

    const salesChange = metrics.previous_sales > 0
      ? ((metrics.total_sales - metrics.previous_sales) / metrics.previous_sales) * 100
      : 0;

    const ordersChange = metrics.previous_orders > 0
      ? ((metrics.total_orders - metrics.previous_orders) / metrics.previous_orders) * 100
      : 0;
  
      // Update KPI data
      setKpiData({
        weeklyRevenue: timePeriod === "week" ? metrics.total_sales : 0,
      monthlyRevenue: timePeriod === "month" ? metrics.total_sales : 0,
      totalOrders: metrics.total_orders,
      conversionRate: 3.2, // Example static value
      salesChange: salesChange.toFixed(1), // Keep one decimal place
      ordersChange: ordersChange.toFixed(1),
      });
  
      // Update last updated timestamp
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [timePeriod]);

  // Initial data fetch
  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  // Set up auto-refresh
  useEffect(() => {
    if (autoRefreshInterval <= 0) return

    const intervalId = setInterval(() => {
      fetchDashboardData()
    }, autoRefreshInterval * 1000)

    return () => clearInterval(intervalId)
  }, [autoRefreshInterval, fetchDashboardData])

  // Handle manual refresh
  const handleRefresh = () => {
    fetchDashboardData()
  }

  // Toggle auto-refresh
  const toggleAutoRefresh = () => {
    setAutoRefreshInterval((prev) => (prev > 0 ? 0 : 30))
  }

  return (
    <div className="flex flex-col sm:gap-4 sm:py-4">
      {/* Page header with title and search */}
      <PageHeader title="Dashboard">
        <div className="flex items-center gap-2">
          
        </div>
      </PageHeader>

      {/* Main content */}
      <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
        {/* Left column - KPIs and orders */}
        <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
          {/* KPI cards */}
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
  {/* Weekly Revenue */}
  <Card>
    <CardHeader className="pb-2">
      <CardDescription>This Week</CardDescription>
      <CardTitle className="text-4xl">
        {isLoading ? (
          <div className="h-10 w-32 animate-pulse bg-muted rounded"></div>
        ) : (
          `₱${Math.round(kpiData.weeklyRevenue).toLocaleString()}`
        )}
      </CardTitle>
    </CardHeader>
    <CardContent>
    <div className="text-xs text-muted-foreground">
      {isLoading ? (
        <div className="h-4 w-20 animate-pulse bg-muted rounded"></div>
      ) : (
        `${kpiData.salesChange}% from last week`
      )}
    </div>
    </CardContent>
  </Card>

  {/* Monthly Revenue */}
  <Card>
    <CardHeader className="pb-2">
      <CardDescription>This Month</CardDescription>
      <CardTitle className="text-4xl">
        {isLoading ? (
          <div className="h-10 w-32 animate-pulse bg-muted rounded"></div>
        ) : (
          `₱${Math.round(kpiData.monthlyRevenue).toLocaleString()}`
        )}
      </CardTitle>
    </CardHeader>
    <CardContent>
    <div className="text-xs text-muted-foreground">
      {isLoading ? (
        <div className="h-4 w-20 animate-pulse bg-muted rounded"></div>
      ) : (
        `${kpiData.salesChange}% from last week`
      )}
    </div>
    </CardContent>
  </Card>

  {/* Total Orders */}
  <Card>
    <CardHeader className="pb-2">
      <CardDescription>Total Orders</CardDescription>
      <CardTitle className="text-4xl">
        {isLoading ? (
          <div className="h-10 w-32 animate-pulse bg-muted rounded"></div>
        ) : (
          Math.round(kpiData.totalOrders).toLocaleString()
        )}
      </CardTitle>
    </CardHeader>
    <CardContent>
    <div className="text-xs text-muted-foreground">
      {isLoading ? (
        <div className="h-4 w-20 animate-pulse bg-muted rounded"></div>
      ) : (
        `${kpiData.ordersChange}% from last week`
      )}
    </div>
    </CardContent>
  </Card>

  {/* Conversion Rate */}
  <Card>
    <CardHeader className="pb-2">
      <CardDescription>Conversion Rate</CardDescription>
      <CardTitle className="text-4xl">
        {isLoading ? (
          <div className="h-10 w-32 animate-pulse bg-muted rounded"></div>
        ) : (
          `${kpiData.conversionRate}%`
        )}
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="text-xs text-muted-foreground">+4.1% from last month</div>
    </CardContent>
  </Card>
</div>

          {/* Recent orders table with tabs */}
          <Tabs defaultValue={timePeriod} onValueChange={(v) => setTimePeriod(v as "week" | "month" | "year")}>
            <div className="flex items-center mb-4">
              <TabsList>
                <TabsTrigger value="week">Week</TabsTrigger>
                <TabsTrigger value="month">Month</TabsTrigger>
                <TabsTrigger value="year">Year</TabsTrigger>
              </TabsList>
              <div className="ml-auto flex items-center gap-2">
              </div>
            </div>
          </Tabs>

          {/* Sales chart */}
          <Card className="flex flex-col h-[600px]">
            <CardHeader>
              <CardTitle>Sales Overview</CardTitle>
              <CardDescription>Sales performance for the {timePeriod}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <SalesChart period={timePeriod} />
            </CardContent>
          </Card>
        </div>

        {/* Right column - Order details */}
        <div className="h-[880px]">
          <OrderDetails />
        </div>
      </main>
    </div>
  )
}

export default Dashboard
