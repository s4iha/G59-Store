"use client"

import type React from "react"
import { Link } from "react-router-dom"
import { ShoppingCart } from "lucide-react"
import type { Product } from "../../types"
import { useCart } from "../../contexts/CartContext"
import { toast } from "sonner"
import { useState } from "react"

interface ProductCardProps {
  product: Product
}

/**
 * ProductCard component
 *
 * Displays a single product in a card format with image, name, price, and add to cart button
 */
export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart()

  // Handle adding product to cart
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault() // Prevent navigation to product detail
    addToCart(product, 1)
    toast.success(`${product.name} added to cart`)
  }

  // Format price with currency symbol
  const formatPrice = (price: number | string) => { 
    const numericPrice = typeof price === "string" ? parseFloat(price) : price 
    return `₱${numericPrice.toFixed(2)}` }

  // Determine if product is on sale
  const isOnSale = product.sale_price && product.sale_price < product.price

  // Fix image URL if needed
  const getImageUrl = () => {
    if (!product.image_url) {
      return "/placeholder.svg?height=300&width=300"
    }

    // If image_url is a relative path without leading slash, add it
    if (!product.image_url.startsWith("http") && !product.image_url.startsWith("/")) {
      return `/${product.image_url}`
    }

    return product.image_url
  }

  const [imageError, setImageError] = useState(false);

  return (
    <Link to={`/products/${product.product_id}`} className="group">
      <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
        {/* Product image */}
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          <img
            src={imageError ? "/placeholder.svg?height=300&width=300" : getImageUrl()}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => {
              if (!imageError) {
                console.error(`Failed to load image for product: ${product.name}`)
                setImageError(true)
              }
            }}
          />

          {/* Sale badge */}
          {isOnSale && (
            <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              SALE
            </span>
          )}

        </div>

        {/* Product info */}
        <div className="p-4">
          <h3 className="font-medium text-gray-900 mb-1 truncate">{product.name}</h3>
          <p className="text-gray-500 text-sm mb-2">{product.category_name}</p>

          <div className="flex items-center">
            {isOnSale ? (
              <>
                <span className="font-bold text-red-600 mr-2">{formatPrice(product.sale_price!)}</span>
                <span className="text-gray-500 text-sm line-through">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="font-bold">{formatPrice(product.price)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
