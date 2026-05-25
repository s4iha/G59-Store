"use client"

import { useState } from "react"
import { Link } from "react-router-dom"
import { Trash2, ArrowLeft, ShoppingBag } from "lucide-react"
import { useCart } from "../contexts/CartContext"

/**
 * CartPage component
 *
 * Displays the shopping cart with items, quantities, and totals
 */
export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal } = useCart()
  const [isUpdating, setIsUpdating] = useState(false)

  // Format price with currency symbol
  const formatPrice = (price: number | string) => {
    const numericPrice = typeof price === "number" ? price : parseFloat(price);
    if (isNaN(numericPrice)) {
      return "₱0.00"; // Fallback for invalid prices
    }
    return `₱${numericPrice.toFixed(2)}`;
  };

  // Handle quantity change
  const handleQuantityChange = (cartItemId: string, quantity: number) => {
    setIsUpdating(true)
    updateQuantity(cartItemId, quantity)
    setTimeout(() => setIsUpdating(false), 500) // Simulate update delay
  }

  // Calculate subtotal
  const subtotal = getCartTotal()

  // Calculate shipping (free over ₱1,000)
  const shipping = subtotal >= 1000 ? 0 : 150

  // Calculate total
  const total = subtotal + shipping

  // Proceed to checkout
  const handleCheckout = async () => {
    try {
      const payload = {
        amount: Math.round(total * 100), // Convert to cents
        billing: {
          name: "Enter Full Name", // Replace with dynamic data
          email: "youremail@example.com", // Replace with dynamic data
        },
        items: cartItems.map(item => ({
          product: {
            product_id: item.product.product_id,
            name: item.product.name,
            price: item.product.sale_price || item.product.price,
            sale_price: item.product.sale_price,
          },
          variant: {
            size: item.variant?.size || null,
            color: item.variant?.color || null,
          },
          quantity: item.quantity,
        })),
      };

      console.log('Sending checkout payload:', payload);

      const response = await fetch("http://localhost/G59/server/api/payment/checkout.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.checkout_url && data.checkout_id) {
        // Save checkout session details
        localStorage.setItem(
          'checkoutSession',
          JSON.stringify({
            id: data.checkout_id,
            url: data.checkout_url,
            reference: data.reference,
            amount: total,
            items: cartItems,
            created_at: new Date().toISOString(),
          })
        );

        console.log('Saved checkoutSession:', localStorage.getItem('checkoutSession'));

        // Redirect to the PayMongo checkout URL
        window.location.href = data.checkout_url;
      } else {
        throw new Error(data.error || 'Invalid checkout response');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to initialize checkout. Please try again.');
    }
  };
  

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Your Cart</h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-16">
          <div className="flex justify-center mb-4">
            <ShoppingBag className="h-16 w-16 text-gray-300" />
          </div>
          <h2 className="text-2xl font-medium mb-4">Your cart is empty</h2>
          <p className="text-gray-500 mb-8">Looks like you haven't added any products to your cart yet.</p>
          <Link
            to="/products"
            className="inline-block bg-black text-white px-6 py-3 rounded-md font-medium hover:bg-gray-800"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="border-b px-6 py-4">
                <h2 className="font-medium">Cart Items ({cartItems.length})</h2>
              </div>

              <ul className="divide-y">
                {cartItems.map((item) => {
                  const basePrice = parseFloat(String(item.product.sale_price || item.product.price || 0));
                  const variantAdjustment = parseFloat(String(item.variant?.price_adjustment || 0));
                  const itemPrice = basePrice + variantAdjustment;
                  const itemTotal = itemPrice * item.quantity

                  return (
                    <li key={item.id} className="px-6 py-4">
                      <div className="flex flex-col sm:flex-row">
                        {/* Product image */}
                        <div className="sm:w-24 h-24 bg-gray-100 rounded-md overflow-hidden flex-shrink-0 mb-4 sm:mb-0">
                          <img
                            src={item.product.image_url || "/placeholder.svg?height=100&width=100"}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Product details */}
                        <div className="sm:ml-6 flex-grow">
                          <div className="flex flex-col sm:flex-row sm:justify-between">
                            <div>
                              <h3 className="font-medium">{item.product.name}</h3>
                              {item.variant && (
                                <p className="text-sm text-gray-500">Size: {item.variant.size || "Default"}</p>
                              )}
                              <p className="text-sm text-gray-500">{formatPrice(itemPrice)}</p>
                            </div>

                            <div className="flex items-center mt-4 sm:mt-0">
                              {/* Quantity selector */}
                              <select
                                value={item.quantity}
                                onChange={(e) => handleQuantityChange(item.id, Number.parseInt(e.target.value))}
                                className="border border-gray-300 rounded-md px-2 py-1 text-sm mr-4"
                              >
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                  <option key={num} value={num}>
                                    {num}
                                  </option>
                                ))}
                              </select>

                              {/* Item total */}
                              <div className="text-right">
                                <p className="font-medium">{formatPrice(itemTotal)}</p>
                              </div>

                              {/* Remove button */}
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="ml-4 text-gray-400 hover:text-red-500"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <div className="px-6 py-4 bg-gray-50">
                <Link to="/products" className="text-sm text-gray-600 hover:text-black flex items-center">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div>
            <div className="bg-white rounded-lg shadow-sm overflow-hidden sticky top-24">
              <div className="border-b px-6 py-4">
                <h2 className="font-medium">Order Summary</h2>
              </div>

              <div className="px-6 py-4 space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                </div>

                <div className="border-t pt-4 flex justify-between font-medium">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={isUpdating}
                  className="w-full bg-black text-white py-3 rounded-md font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Proceed to Checkout
                </button>

                <p className="text-xs text-gray-500 text-center">Shipping and taxes calculated at checkout</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
