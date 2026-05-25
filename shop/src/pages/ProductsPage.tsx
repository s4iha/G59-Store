"use client"

import { useState, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { Filter, SlidersHorizontal } from "lucide-react"
import ProductCard from "../components/products/ProductCard"
import { fetchProducts, fetchCategories } from "../services/api"
import type { Product, Category } from "../types"

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [showFilters, setShowFilters] = useState(false)

  // Get query parameters and navigation
  const location = useLocation()
  const navigate = useNavigate()
  const queryParams = new URLSearchParams(location.search)
  const categoryId = queryParams.get("category_id")
  const searchQuery = queryParams.get("search")

  // Load products and categories
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError("")

        // Prepare filter parameters
        const params: Record<string, string> = {}
        if (categoryId) params.category_id = categoryId
        if (searchQuery) params.search = searchQuery

        console.log("Fetching products with params:", params)

        // Fetch products and categories
        const [productsData, categoriesData] = await Promise.all([fetchProducts(params), fetchCategories()])

        setProducts(productsData)
        setCategories(categoriesData)

        console.log("Products loaded:", productsData.length)
        console.log("Categories loaded:", categoriesData.length)
      } catch (error) {
        console.error("Error loading products:", error)
        setError("Failed to load products. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [categoryId, searchQuery, location.search]) // Add location.search as a dependency

  // Filter products by category
  const filterByCategory = (categoryId: string) => {
    // Create new URLSearchParams to preserve other parameters
    const newParams = new URLSearchParams(location.search)

    // Set or update the category_id parameter
    newParams.set("category_id", categoryId)

    // Navigate to the new URL which will trigger the useEffect
    navigate(`/products?${newParams.toString()}`)
  }

  // Clear all filters
  const clearFilters = () => {
    navigate("/products")
  }

  // Get the current category name
  const getCurrentCategoryName = () => {
    if (!categoryId) return "All Products"

    const category = categories.find((c) => c.id.toString() === categoryId)
    return category ? category.name : "All Products"
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{getCurrentCategoryName()}</h1>
          <p className="text-gray-600">{loading ? "Loading products..." : `${products.length} products`}</p>
        </div>

        <div className="mt-4 md:mt-0">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center bg-gray-100 px-4 py-2 rounded-md hover:bg-gray-200"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </button>
        </div>
      </div>

      {/* Filters section */}
      {showFilters && (
        <div className="bg-gray-50 p-4 rounded-md mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-medium">Filter by Category</h2>
            <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-black">
              Clear all
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => filterByCategory(category.id.toString())}
                className={`px-3 py-1 rounded-full text-sm ${
                  categoryId === category.id.toString() ? "bg-black text-white" : "bg-gray-200 hover:bg-gray-300"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error message */}
      {error && <div className="bg-red-50 text-red-500 p-4 rounded-md mb-8">{error}</div>}

      {/* Products grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array(8)
            .fill(0)
            .map((_, index) => (
              <div key={index} className="bg-gray-200 rounded-lg h-64 animate-pulse"></div>
            ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.product_id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <SlidersHorizontal className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium mb-2">No products found</h3>
          <p className="text-gray-500">Try changing your filters or check back later for new products.</p>
        </div>
      )}
    </div>
  )
}
