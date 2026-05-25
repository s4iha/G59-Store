/**
 * Product interface
 */
export interface Product {
    product_id: number
    name: string
    description: string
    price: number
    sale_price?: number
    category_id: number
    category_name: string
    image_url: string
    additional_images?: string[]
    stock: number
    created_at?: string
    updated_at?: string
    variants?: ProductVariant[]
  }
  
  /**
   * Product variant interface
   */
  export interface ProductVariant {
    id: number
    product_id: number
    size?: string
    color?: string
    stock: number
    price_adjustment: number
  }
  
  /**
   * Category interface
   */
  export interface Category {
    id: number
    name: string
    description?: string
  }
  
  /**
   * Order interface
   */
  export interface Order {
    id: number
    user_id?: number
    status: string
    total: number
    shipping_address: Address
    billing_address: Address
    payment_method: string
    created_at: string
    updated_at: string
    items: OrderItem[]
  }
  
  /**
   * Order item interface
   */
  export interface OrderItem {
    id: number
    order_id: number
    product_id: number
    product_name: string
    variant_id?: number
    variant_name?: string
    quantity: number
    price: number
  }
  
  /**
   * Address interface
   */
  export interface Address {
    first_name: string
    last_name: string
    address_line1: string
    address_line2?: string
    city: string
    state: string
    postal_code: string
    country: string
    phone: string
  }
  
  /**
   * User interface
   */
  export interface User {
    id: number
    email: string
    first_name: string
    last_name: string
    addresses?: Address[]
  }
  