"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { salesService } from "@/services/salesService"
import { LineChart, BarChart } from "@/components/ui/chart"

interface SalesChartProps {
  period: "week" | "month" | "year"
}

export default function SalesChart({ period }: SalesChartProps) {
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [chartType, setChartType] = useState<"line" | "bar">("line")

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await salesService.getSalesData(period)

        if (response && response.data) {
          // Format data for the chart in the format expected by shadcn/ui chart
          const formattedData = response.data.map((item: any) => ({
            date: item.time_period,
            revenue: Number(item.revenue) || 0,
            orders: Number(item.total_orders) || 0,
          }))

          setChartData(formattedData)
        } else {
          setError("No data available")
        }
      } catch (err) {
        console.error("Failed to fetch sales data:", err)
        setError("Failed to load sales data")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [period])

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
    }).format(value)
  }

  // Render appropriate chart based on chartType
  const renderChart = () => {
    if (loading) {
      return (
        <div className="flex flex-col space-y-3">
          <Skeleton className="h-[300px] w-full" />
        </div>
      )
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-[300px]">
          <p className="text-muted-foreground">{error}</p>
        </div>
      )
    }

    if (chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-[300px]">
          <p className="text-muted-foreground">No data available for the selected period</p>
        </div>
      )
    }

    // Define chart colors
    const colors = ["#3b82f6", "#10b981"]

    if (chartType === "bar") {
      return (
        <div className="h-[300px]">
          <BarChart
            data={chartData}
            index="date"
            categories={["revenue", "orders"]}
            colors={colors}
            valueFormatter={(value) => (value >= 1000 ? formatCurrency(value) : value.toString())}
          />
        </div>
      )
    } else {
      return (
        <div className="h-[300px]">
          <LineChart
            data={chartData}
            index="date"
            categories={["revenue", "orders"]}
            colors={colors}
            valueFormatter={(value) => (value >= 1000 ? formatCurrency(value) : value.toString())}
          />
        </div>
      )
    }
  }

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <Tabs
          defaultValue={chartType}
          onValueChange={(value) => setChartType(value as "line" | "bar")}
          className="w-full"
        >
          <TabsList className="grid w-full max-w-[200px] grid-cols-2">
            <TabsTrigger value="line">Line</TabsTrigger>
            <TabsTrigger value="bar">Bar</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {renderChart()}
    </div>
  )
}
