"use client"

import { useState, useEffect } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { salesService } from "@/services/salesService"
import { PieChart } from "@/components/ui/chart"

interface SalesByCategoryProps {
  period: "week" | "month" | "year"
}

// Define colors for pie chart segments
const COLORS = [
  "#3b82f6", // blue
  "#10b981", // green
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316", // orange
  "#6366f1", // indigo
]

export default function SalesByCategory({ period }: SalesByCategoryProps) {
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await salesService.getSalesByCategory(period)

        if (response && Array.isArray(response)) {
          // Format data for the pie chart in the format expected by shadcn/ui chart
          const formattedData = response.map((item: any) => ({
            category: item.category_name,
            value: Number(item.total_sales) || 0,
          }))

          setChartData(formattedData)
        } else {
          setError("No data available")
        }
      } catch (err) {
        console.error("Failed to fetch sales by category:", err)
        setError("Failed to load category data")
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
        <p className="text-muted-foreground">No category data available for the selected period</p>
      </div>
    )
  }

  return (
    <div className="h-[300px]">
      <PieChart
        data={chartData}
        index="category"
        categories={["value"]}
        colors={COLORS}
        valueFormatter={(value) => formatCurrency(value)}
      />
    </div>
  )
}
