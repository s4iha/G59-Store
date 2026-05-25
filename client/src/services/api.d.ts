/**
 * Product interface representing a product in the system
 * Matches the structure returned by the PHP backend
 */
export interface Product {
  product_id: number
  name: string
  description: string
  price: number
  category_id: number
  category_name: string 
  image_url?: string 
  stock: number 
  created_at?: string 
  updated_at?: string 
  variants?: ProductVariant[] 
  status?: string 
}


/**
 * Product variant interface for size/color variations
 */
export interface ProductVariant {
  id?: number
  product_id: number
  size?: string
  color?: string
  stock: number
  price_adjustment: number
}

/**
 * Category interface representing product categories
 */
export interface Category {
  id: number
  name: string
  description?: string // Categories have descriptions
  created_at?: string // Creation timestamp
  updated_at?: string // Last update timestamp
}

/**
 * Response structure for collection endpoints
 * Most API methods return { records: T[] } rather than T[]
 */
export interface ApiResponse<T> {
  status?: string
  records?: T[]
  record?: T
  message?: string
}

/**
 * Image upload response structure
 */
export interface ImageUploadResponse {
  message: string
  url: string
}

/**
 * Sales data point structure for charts
 */
export interface SalesDataPoint {
  time_period: string
  revenue: number
  profit: number
}

/**
 * Category sales data point structure for pie charts
 */
export interface CategorySalesDataPoint {
  name: string
  value: number
}

/**
 * Product API methods
 */
export const productAPI: {
  // Returns ApiResponse<Product> instead of Product[]
  getAll(): Promise<ApiResponse<Product>>

  // Returns a single product, not wrapped in ApiResponse
  getById(id: number): Promise<Product>

  // Returns message response
  create(product: Product): Promise<{ message: string; product_id: number }>

  // Returns message response
  update(product: Product): Promise<{ message: string }>

  // Returns message response
  delete(id: number): Promise<{ message: string }>

  // Returns ApiResponse<Product> instead of Product[]
  search(query: string): Promise<ApiResponse<Product>>

  // Returns array of data points for charts
  getSalesData(period?: string): Promise<SalesDataPoint[]>

  // Returns array of category data points
  getSalesByCategory(period?: string): Promise<CategorySalesDataPoint[]>

  addVariant(variant: ProductVariant): Promise<{ message: string }>


  updateVariant(variant: ProductVariant): Promise<{ message: string }>


  deleteVariant(variantId: number): Promise<{ message: string }>


  getVariants(productId: number): Promise<ProductVariant[]>
  
}

/**
 * Category API methods
 */
export const categoryAPI: {
  // Returns ApiResponse<Category> instead of Category[]
  getAll(): Promise<ApiResponse<Category>>
}

/**
 * Image upload function
 * @param imageFile - The file to upload
 * @returns Promise with upload result including URL
 */
export function uploadProductImage(imageFile: File): Promise<ImageUploadResponse>
