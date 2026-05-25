// Base API URL - points to your server backend
const API_BASE_URL = "http://localhost/G59/server/api"
import type { Product } from "../types"

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error("API Request Failed:", error)
    throw error
  }
}

/**
 * Fetch all products with optional filtering
 * This will fetch ALL products without pagination by default
 */
export async function fetchProducts(params: Record<string, string> = {}) {
  // Set a high limit to ensure we get all products
  const allParams = { limit: "100", ...params }

  // Build query string from params
  const queryString = Object.keys(allParams).length > 0 ? "?" + new URLSearchParams(allParams).toString() : ""

  console.log("API Request URL:", `/products/read.php${queryString}`)

  const response = await fetchAPI(`/products/read.php${queryString}`)
  console.log("API Response:", response)

  return response.records || []
}

/**
 * Fetch a single product by ID
 */
export async function fetchProductById(product_id: number) {
  try {
    console.log(`Fetching product with ID: ${product_id}`)

    if (!product_id) {
      console.error("Product ID is missing")
      throw new Error("Product ID is required")
    }

    const url = `${API_BASE_URL}/products/read_one.php?product_id=${product_id}`
    console.log(`Full API URL: ${url}`)

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    console.log("API Response:", data)

    if (!data || !data.record) {
      console.error("API response missing 'record' property:", data)
      throw new Error("Invalid API response format")
    }

    return data.record
  } catch (error) {
    console.error("Error in fetchProductById:", error)
    throw error
  }
}

/**
 * Fetch featured products (most recent products as featured)
 */
export async function fetchFeaturedProducts(): Promise<Product[]> {
  try {
    // Get all featured products (up to 100)
    const response = await fetchAPI("/products/read.php?limit=100&sort=created_at&order=desc")
    return response.records || []
  } catch (error) {
    console.error("Error fetching featured products:", error)
    return []
  }
}

/**
 * Fetch products by category
 */
export async function fetchProductsByCategory(category_id: number): Promise<Product[]> {
  try {
    // Get all products in this category (up to 100)
    const response = await fetchAPI(`/products/read.php?category_id=${category_id}&limit=100`)
    return response.records || []
  } catch (error) {
    console.error(`Error fetching products for category ${category_id}:`, error)
    return []
  }
}

/**
 * Fetch new arrivals (most recent products)
 */
export async function fetchNewArrivals(): Promise<Product[]> {
  try {
    // Get all new arrivals (up to 100)
    const response = await fetchAPI("/products/read.php?limit=100&sort=created_at&order=desc")
    return response.records || []
  } catch (error) {
    console.error("Error fetching new arrivals:", error)
    return []
  }
}

/**
 * Fetch related products
 */
export async function fetchRelatedProducts(productId: number, categoryId: number) {
  // Fetch products in the same category, excluding the current product
  const response = await fetchAPI(`/products/read.php?category_id=${categoryId}&exclude=${productId}&limit=100`)
  return response.records || []
}

/**
 * Fetch all categories
 */
export async function fetchCategories() {
  const response = await fetchAPI("/categories/read.php")
  return response.records || []
}

/**
 * Search products
 */
export async function searchProducts(query: string) {
  const response = await fetchAPI(`/products/search.php?q=${encodeURIComponent(query)}`)
  return response.records || []
}
