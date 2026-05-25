"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { Product, ProductVariant } from "../types"

// Define cart item type
export interface CartItem {
  id: string // Unique ID for cart item (product ID + variant ID if applicable)
  product: Product
  quantity: number
  variant?: ProductVariant
}

// Define cart context type
interface CartContextType {
  cartItems: CartItem[]
  addToCart: (product: Product, quantity: number, variant?: ProductVariant | null) => void
  removeFromCart: (cartItemId: string) => void
  updateQuantity: (cartItemId: string, quantity: number) => void
  clearCart: () => void
  getCartTotal: () => number
  getCartCount: () => number
}

// Create context
const CartContext = createContext<CartContextType | undefined>(undefined)

// Provider component
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  // Restore cart items from local storage on app load
  useEffect(() => {
    const savedCartItems = localStorage.getItem('cartItems');
    if (savedCartItems) {
      setCartItems(JSON.parse(savedCartItems));
    }
  }, []);

  // Generate a unique ID for cart items
  const generateCartItemId = (product: Product, variant?: ProductVariant | null) => {
    return variant ? `${product.product_id}-${variant.id}` : `${product.product_id}`
  }

  // Add item to cart
  const addToCart = (product: Product, quantity: number, variant?: ProductVariant | null) => {
    const cartItemId = generateCartItemId(product, variant);
  
    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex((item) => item.id === cartItemId);
  
      if (existingItemIndex >= 0) {
        // Update quantity of existing item
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + quantity, // Increment by the passed quantity
        };
        console.log("Updated Cart Items:", updatedItems); // Debug log
        return updatedItems;
      } else {
        // Add new item
        const newItems = [
          ...prevItems,
          {
            id: cartItemId,
            product,
            quantity, // Set the initial quantity
            variant: variant || undefined, // Ensure variant is included
          },
        ];
        console.log("Updated Cart Items:", newItems); // Debug log
        return newItems;
      }
    });
  };

  // Remove item from cart
  const removeFromCart = (cartItemId: string) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== cartItemId))
  }

  // Update item quantity
  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId)
      return
    }

    setCartItems((prevItems) => prevItems.map((item) => (item.id === cartItemId ? { ...item, quantity } : item)))
  }

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cartItems'); // Clear from local storage
  }

  // Calculate total price of items in cart
  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const basePrice = parseFloat(String(item.product.sale_price || item.product.price || 0));
      const variantAdjustment = parseFloat(String(item.variant?.price_adjustment || 0));
      const itemPrice = basePrice + variantAdjustment;
      return total + itemPrice * item.quantity;
    }, 0);
  }

  // Get total number of items in cart
  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0)
  }

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

// Custom hook to use cart context
export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
