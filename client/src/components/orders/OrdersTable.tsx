import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { MoreHorizontal, Eye } from "lucide-react"
import { toast } from "sonner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"

interface OrdersTableProps {
  orders: {
    order_id: string;
    order_number?: string;
    customer_name: string;
    created_at: string;
    total_amount: string;
    status: string;
    payment_status?: string;
  }[];
  searchQuery?: string
  onStatusChange?: (orderId: string, newStatus: string) => void
}

const statusOptions = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

const getStatusColor = (status: string) => {
  switch(status?.toLowerCase()) {
    case 'pending':
      return 'outline'
    case 'processing':
      return 'default'
    case 'shipped':
      return 'secondary'
    case 'delivered':
      return 'default'
    case 'cancelled':
      return 'destructive'
    default:
      return 'outline'
  }
}

const getStatusLabel = (status: string) => {
  return status?.charAt(0).toUpperCase() + status?.slice(1).toLowerCase()
}

/**
 * Orders table component
 * - Shows order list with filtering and search
 * - Includes actions for viewing and managing orders
 * - Status update functionality
 */
function OrdersTable({ orders, onStatusChange }: OrdersTableProps) {
  
  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch('http://localhost/G59/server/api/orders/update_status.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ order_id: orderId, status: newStatus }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success(`Order status updated to ${getStatusLabel(newStatus)}`)
        onStatusChange?.(orderId, newStatus)
      } else {
        toast.error('Failed to update order status')
      }
    } catch (error) {
      console.error('Error updating order status:', error)
      toast.error('Error updating order status')
    }
  }

  // Filter orders based on search query

  if (orders.length === 0) {
    return <p>No orders found.</p>
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Orders</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.order_id}>
                <TableCell className="font-medium">{order.order_number || order.order_id}</TableCell>
                <TableCell>{order.customer_name || "N/A"}</TableCell>
                <TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell>
                <TableCell>₱{parseFloat(order.total_amount).toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant={getStatusColor(order.status)}>
                    {getStatusLabel(order.status)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <div className="px-2 py-1.5 text-sm font-medium">Update Status</div>
                      <DropdownMenuSeparator />
                      {statusOptions.map((status) => (
                        <DropdownMenuItem
                          key={status}
                          onClick={() => handleStatusUpdate(order.order_id, status)}
                          disabled={order.status === status}
                        >
                          {getStatusLabel(status)}
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export default OrdersTable
