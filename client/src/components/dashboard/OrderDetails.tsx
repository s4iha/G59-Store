import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { Copy, CreditCard, MoreVertical, Truck } from "lucide-react";
import { Pagination, PaginationContent, PaginationItem } from "../ui/pagination";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "../ui/badge";

interface Order {
  order_number: string;
  payment_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total_amount: number;
  status: string;
  payment_status: string;
  shipping_address: string;
  billing_address: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

interface OrderItem {
  product_name: string;
  quantity: number;
  price: number;
  variant?: {
    size?: string;
    color?: string;
  };
}

function OrderDetails() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrderIndex, setCurrentOrderIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch orders from the backend
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("http://localhost/G59/server/api/orders/read.php");
        const data: { orders: Order[] } = await response.json();
        setOrders(data.orders || []);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch orders:", error);
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Handle pagination
  const handlePreviousOrder = () => {
    if (currentOrderIndex > 0) {
      setCurrentOrderIndex(currentOrderIndex - 1);
    }
  };

  const handleNextOrder = () => {
    if (currentOrderIndex < orders.length - 1) {
      setCurrentOrderIndex(currentOrderIndex + 1);
    }
  };

  if (loading) {
    return <div>Loading orders...</div>;
  }

  if (orders.length === 0) {
    return <div>No orders found.</div>;
  }

  const currentOrder = orders[currentOrderIndex];
  console.log("Order Items:", currentOrder.items);

  return (
    <Card className="w-full h-full flex flex-col"> {/* 481px = header + chart(345px) + padding */}
      <CardHeader className="flex-none flex flex-row items-start justify-between bg-muted/50 p-6">
        <div className="grid gap-0.5">
          <CardTitle className="group flex items-center gap-2 text-lg">
            Order {currentOrder.order_number}
            <Button
              size="icon"
              variant="outline"
              className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
              onClick={() => navigator.clipboard.writeText(currentOrder.order_number)}
            >
              <Copy className="h-3 w-3" />
              <span className="sr-only">Copy Order ID</span>
            </Button>
          </CardTitle>
          <CardDescription>
            Created: {new Date(currentOrder.created_at).toLocaleDateString()}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-6">
        {/* Order Items Section */}
        <div className="grid gap-3">
          <div className="font-semibold">Order Details</div>
          <ul className="grid gap-3">
            {currentOrder.items?.map((item, index) => (
              <li key={index} className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  {item.product_name} 
                  {item.variant && (
                    <span className="text-xs">
                      ({item.variant.size} - {item.variant.color})
                    </span>
                  )}
                  x {item.quantity}
                </span>
                <span>₱{(Number(item.price) || 0).toFixed(2)}</span>
              </li>
            ))}
          </ul>

          <Separator className="my-2" />

          {/* Total Section */}
          <div className="flex justify-between font-medium">
            <span>Total Amount</span>
            <span>₱{(Number(currentOrder.total_amount) || 0).toFixed(2)}</span>
          </div>
        </div>

        <Separator className="my-4" />

        {/* Customer Information */}
        <div className="grid gap-3">
          <div className="font-semibold">Customer Information</div>
          <dl className="grid gap-2">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Name:</dt>
              <dd>{currentOrder.customer_name || 'N/A'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Email:</dt>
              <dd>
                <a href={`mailto:${currentOrder.customer_email}`} className="text-primary hover:underline">
                  {currentOrder.customer_email || 'N/A'}
                </a>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Phone:</dt>
              <dd>
                <a href={`tel:${currentOrder.customer_phone}`} className="text-primary hover:underline">
                  {currentOrder.customer_phone || 'N/A'}
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <Separator className="my-4" />

        {/* Shipping & Billing */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="font-semibold mb-2">Shipping Address</div>
            <p className="text-muted-foreground whitespace-pre-line">
              {currentOrder.shipping_address || 'No shipping address provided'}
            </p>
          </div>
          <div>
            <div className="font-semibold mb-2">Billing Address</div>
            <p className="text-muted-foreground whitespace-pre-line">
              {currentOrder.billing_address || 'Same as shipping address'}
            </p>
          </div>
        </div>
      </CardContent>

      {/* Footer with Pagination */}
      <CardFooter className="flex-none flex items-center justify-between border-t bg-muted/50 p-4">
        <div className="text-xs text-muted-foreground">
          Last Updated: <time dateTime={currentOrder.updated_at}>
            {new Date(currentOrder.updated_at).toLocaleDateString()}
          </time>
        </div>
        <Pagination className="ml-auto">
          <PaginationContent>
            <PaginationItem>
              <Button 
                size="icon" 
                variant="outline" 
                className="h-6 w-6"
                onClick={handlePreviousOrder} 
                disabled={currentOrderIndex === 0}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
            </PaginationItem>
            <PaginationItem>
              <Button 
                size="icon" 
                variant="outline" 
                className="h-6 w-6"
                onClick={handleNextOrder} 
                disabled={currentOrderIndex === orders.length - 1}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </CardFooter>
    </Card>
  );
}

export default OrderDetails;
