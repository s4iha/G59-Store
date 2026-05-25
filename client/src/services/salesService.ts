/**
 * Sales Service
 *
 * Handles all API calls related to sales data
 */

// Base API URL - adjust to match your server configuration
const API_BASE_URL = "http://localhost/g59/server/api"

// Types for sales data
export interface SalesData {
  time_period: string
  revenue: number
  total_orders: number
  average_order_value: number
}

export interface SalesByCategory {
  category_name: string
  total_sales: number
}

export interface SalesMetrics {
  total_sales: number
  total_orders: number
  average_order_value: number
}

export interface RealtimeData {
  timestamp: string
  recent_sales: {
    hour: string
    revenue: number
    total_orders: number
  }[]
  today_total: {
    today_revenue: number
    today_orders: number
  }
  recent_orders: {
    id: number
    total_price: number
    created_at: string
    product_name: string
  }[]
}

/**
 * Sales service with methods to fetch sales data
 */
export const salesService = {
  /**
   * Get sales data for the specified time period
   */
  getSalesData: async (period: "week" | "month" | "year" = "month") => {
    try {
      console.log(`Fetching sales data for period: ${period}`)
      const response = await fetch(`${API_BASE_URL}/sales/read.php?period=${period}&type=overview`)

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      console.log("Sales data response:", data)
      return data
    } catch (error) {
      console.error("Error fetching sales data:", error)
      throw error
    }
  },

  /**
   * Get sales data by category for the specified time period
   */
  getSalesByCategory: async (period: "week" | "month" | "year" = "month") => {
    try {
      console.log(`Fetching sales by category for period: ${period}`)
      const response = await fetch(`${API_BASE_URL}/sales/read.php?period=${period}&type=by_category`)

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      console.log("Sales by category response:", data)
      return data.data || []
    } catch (error) {
      console.error("Error fetching sales by category:", error)
      throw error
    }
  },

  /**
   * Get sales metrics (totals) for the specified time period
   */
  getSalesMetrics: async (period: "week" | "month" | "year" = "month"): Promise<SalesMetrics & { previous_sales: number; previous_orders: number }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/sales/read.php?period=${period}&type=overview`);
  
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
  
      const data = await response.json();
      console.log("Sales metrics response:", data);
  
      if (data && data.data && Array.isArray(data.data)) {
        const totalSales = data.data.reduce((sum: number, item: any) => sum + Number(item.revenue || 0), 0);
        const totalOrders = data.data.reduce((sum: number, item: any) => sum + Number(item.total_orders || 0), 0);
        const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
  
        const previousSales = data.previous_data?.total_sales || 0;
        const previousOrders = data.previous_data?.total_orders || 0;
  
        return {
          total_sales: totalSales,
          total_orders: totalOrders,
          average_order_value: avgOrderValue,
          previous_sales: previousSales,
          previous_orders: previousOrders,
        };
      }
  
      return {
        total_sales: 0,
        total_orders: 0,
        average_order_value: 0,
        previous_sales: 0,
        previous_orders: 0,
      };
    } catch (error) {
      console.error("Error fetching sales metrics:", error);
      return {
        total_sales: 0,
        total_orders: 0,
        average_order_value: 0,
        previous_sales: 0,
        previous_orders: 0,
      };
    }
  },

  /**
   * Get real-time sales data for the dashboard
   */
  getRealtimeData: async (): Promise<RealtimeData> => {
    try {
      console.log("Fetching real-time sales data")
      const response = await fetch(`${API_BASE_URL}/sales/realtime_data.php`)

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      console.log("Real-time data response:", data)
      return data
    } catch (error) {
      console.error("Error fetching real-time data:", error)
      throw error
    }
  },
}
