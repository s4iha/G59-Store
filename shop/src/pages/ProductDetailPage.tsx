"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, Link } from "react-router-dom"
import { ShoppingCart, Heart, ArrowLeft, Check, Star } from "lucide-react"
import { useCart } from "../contexts/CartContext"
import type { Product, ProductVariant } from "../types"
import { fetchProductById, fetchRelatedProducts } from "../services/api"
import ProductCard from "../components/products/ProductCard"
import { toast } from "sonner"

/**
 * ProductDetailPage component
 *
 * Displays detailed information about a single product
 */
export default function ProductDetailPage() {
  const { product_id } = useParams()

  const { addToCart } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [selectedImage, setSelectedImage] = useState<string>("")

  // Fetch product data when component mounts or ID changes
  useEffect(() => {
    console.log("Product ID from URL:", product_id);
    const loadProduct = async () => {
      if (!product_id) {
        console.error("Product ID is missing");
        toast.error("Invalid product ID");
        return <div>Invalid product ID</div>;
      }

      try {
        setLoading(true)
        const productData = await fetchProductById(Number.parseInt(product_id))
        if (productData) {
          setProduct(productData)
          setSelectedImage(productData.image_url || "")

          // If product has variants, select the first one by default
          if (productData.variants && productData.variants.length > 0) {
            setSelectedVariant(productData.variants[0])
          }

          // Fetch related products
          const related = await fetchRelatedProducts(Number.parseInt(product_id), productData.category_id)
          setRelatedProducts(related)
        } else {
          console.error("Product data is undefined")
          toast.error("Product not found")
        }
      } catch (error) {
        console.error("Error loading product:", error)
        toast.error("Failed to load product details")
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [product_id])

  // Handle quantity change
  const handleQuantityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setQuantity(Number.parseInt(e.target.value))
  }

  // Handle variant selection
  const handleVariantChange = (variant: ProductVariant) => {
    setSelectedVariant(variant)
  }

  // Handle add to cart
  const handleAddToCart = () => {
    if (!product) return;
  
    console.log("Adding to cart with quantity:", quantity); // Debug log
    addToCart(product, quantity, selectedVariant);
    toast.success(`${product.name} added to cart`);
  
    // Reset quantity to 1 after adding to cart
    setQuantity(1);
  };

  // Format price with currency symbol
  const formatPrice = (price: number | string) => {
    const numericPrice = typeof price === "string" ? parseFloat(price) : price;
    if (isNaN(numericPrice)) {
      return "₱0.00"; // Fallback for invalid price
    }
    return `₱${numericPrice.toFixed(2)}`;
  };

  // Calculate current price (considering variants and sales)
  const calculateCurrentPrice = () => {
    if (!product) return 0;
  
    let basePrice = product.sale_price || product.price;
  
    // Convert basePrice to a number
    basePrice = typeof basePrice === "string" ? parseFloat(basePrice) : basePrice;
  
    // Add variant price adjustment if a variant is selected
    if (selectedVariant) {
      const adjustment = typeof selectedVariant.price_adjustment === "string"
        ? parseFloat(selectedVariant.price_adjustment)
        : selectedVariant.price_adjustment;
  
      basePrice += adjustment || 0;
    }
  
    return basePrice;
  };

  // Determine if product is on sale
  const isOnSale = product?.sale_price && product.sale_price < product.price

  // Determine if product is in stock
  const isInStock = product && (selectedVariant ? selectedVariant.stock > 0 : product.stock > 0)

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
        <p className="mb-8">The product you're looking for doesn't exist or has been removed.</p>
        <Link to="/products" className="inline-block bg-black text-white px-6 py-3 rounded-md">
          Back to Products
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link to="/products" className="text-gray-600 hover:text-black flex items-center text-sm">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Products
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Product images */}
        <div>
          {/* Main image */}
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
            <img
              src={selectedImage || "/placeholder.svg?height=600&width=600"}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Thumbnail images */}
          {product.additional_images && product.additional_images.length > 0 && (
            <div className="grid grid-cols-5 gap-2">
              <button
                onClick={() => setSelectedImage(product.image_url || "")}
                className={`aspect-square rounded border ${
                  selectedImage === product.image_url ? "border-black" : "border-gray-200"
                }`}
              >
                <img
                  src={product.image_url || "/placeholder.svg?height=100&width=100"}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </button>

              {product.additional_images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(image)}
                  className={`aspect-square rounded border ${
                    selectedImage === image ? "border-black" : "border-gray-200"
                  }`}
                >
                  <img
                    src={image || "/placeholder.svg"}
                    alt={`${product.name} - Image ${index + 2}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div>
          {/* Category */}
          <div className="mb-2">
            <Link to={`/products?category=${product.category_id}`} className="text-gray-500 text-sm hover:underline">
              {product.category_name}
            </Link>
          </div>

          {/* Product name */}
          <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

          {/* Price */}
          <div className="mb-6">
            {isOnSale ? (
              <div className="flex items-center">
                <span className="text-2xl font-bold text-red-600 mr-3">{formatPrice(calculateCurrentPrice())}</span>
                <span className="text-gray-500 line-through">{formatPrice(product.price)}</span>
              </div>
            ) : (
              <span className="text-2xl font-bold">{formatPrice(calculateCurrentPrice())}</span>
            )}
          </div>

          {/* Description */}
          <div className="mb-6">
            <p className="text-gray-700">{product.description}</p>
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="mb-6">
              <h3 className="font-medium mb-2">Size</h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => handleVariantChange(variant)}
                    className={`px-4 py-2 border rounded-md ${
                      selectedVariant?.id === variant.id
                        ? "border-black bg-black text-white"
                        : "border-gray-300 hover:border-gray-400"
                    } ${variant.stock === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={variant.stock === 0}
                  >
                    {variant.size || "Default"}
                    {variant.stock === 0 && " - Out of Stock"}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-6">
            <h3 className="font-medium mb-2">Quantity</h3>
            <select
              value={quantity}
              onChange={handleQuantityChange}
              className="border border-gray-300 rounded-md px-4 py-2 w-24"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>

          {/* Add to cart */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <button
              onClick={handleAddToCart}
              disabled={!isInStock}
              className={`flex-1 flex items-center justify-center px-6 py-3 rounded-md font-medium ${
                isInStock ? "bg-black text-white hover:bg-gray-800" : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              {isInStock ? "Add to Cart" : "Out of Stock"}
            </button>

          </div>

          {/* Product details */}
          <div className="border-t border-gray-200 pt-6">
            <div className="mb-4">
              <div className="flex items-center text-sm">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>In stock and ready to ship</span>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center text-sm">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Free shipping on orders over ₱1,000</span>
              </div>
            </div>

            <div>
              <div className="flex items-center text-sm">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>30-day easy returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold mb-8">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProducts.map((product) => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
