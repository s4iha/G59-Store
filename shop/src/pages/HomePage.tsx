"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import ProductCard from "../components/products/ProductCard"
import type { Product, Category } from "../types"
import { fetchFeaturedProducts, fetchNewArrivals, fetchCategories } from "../services/api"
import { toast } from "sonner"

// Import images - make sure these paths are correct
// If images are in public folder, use absolute paths
const heroImg = "/images/hero.jpg"
const newsletterImg = "/images/newsletter2.jpg"

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [newArrivals, setNewArrivals] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError("")

        // Fetch categories and products
        const [featured, newArrivals, categoriesData] = await Promise.all([
          fetchFeaturedProducts(),
          fetchNewArrivals(),
          fetchCategories(),
        ])

        console.log("Featured products:", featured)
        console.log("New arrivals:", newArrivals)
        console.log("Categories:", categoriesData)

        setFeaturedProducts(featured)
        setNewArrivals(newArrivals)
        setCategories(categoriesData.slice(0, 3)) // Get first 3 categories
      } catch (error) {
        console.error("Error loading homepage data:", error)
        setError("Failed to load products. Please try again later.")
        toast.error("Failed to load products")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const handleNewsletterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    toast.success("Thank you for subscribing to our newsletter!")
    e.currentTarget.reset()
  }

  // Function to get category image based on name or id
  const getCategoryImage = (category: Category) => {
    const name = category.name.toLowerCase()
    if (name.includes("shirt") || name.includes("tee")) {
      return "/images/thumbnail_t-shirt.jpg"
    } else if (name.includes("hoodie") || name.includes("sweatshirt")) {
      return "/images/thumbnail_hoodie.jpg"
    } else {
      return "/images/thumbnail_jacket.jpg"
    }
  }

  return (
    <div>
      {/* Hero section */}
      <section className="relative bg-black text-white min-h-[500px] flex items-center">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{
            backgroundImage: `url(${heroImg})`,
          }}
        />
        {/* Content container */}
        <div className="relative z-10 container mx-auto px-4 py-24 md:py-32">
          <div className="max-w-lg">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">New Season Collection</h1>
            <p className="text-lg mb-8">
              Discover our latest arrivals and elevate your style with G59's premium quality merchandise.
            </p>
            <Link
              to="/products"
              className="inline-block bg-white text-black px-6 py-3 rounded-md font-medium hover:bg-gray-100 transition-colors"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>

      {/* Featured categories */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Shop by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {loading ? (
              // Loading placeholders for categories
              Array(3)
                .fill(0)
                .map((_, index) => (
                  <div key={index} className="relative h-80 rounded-lg overflow-hidden bg-gray-200 animate-pulse"></div>
                ))
            ) : categories.length > 0 ? (
              // Render actual categories
              categories.map((category) => (
                <Link key={category.id} to={`/products?category_id=${category.id}`} className="group">
                  <div className="relative h-80 rounded-lg overflow-hidden">
                    <img
                      src={getCategoryImage(category) || "/placeholder.svg"}
                      alt={`${category.name} Category`}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = "/placeholder.svg?height=400&width=300"
                      }}
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-end p-6 z-10">
                      <div>
                        <h3 className="text-white text-xl font-bold mb-2">{category.name}</h3>
                        <span className="text-white text-sm flex items-center">
                          Shop Now <ArrowRight className="h-4 w-4 ml-2" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              // Fallback if no categories
              <p className="col-span-3 text-center py-8 text-gray-500">No categories available</p>
            )}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Featured Products</h2>
            <Link to="/products" className="text-sm font-medium flex items-center hover:underline">
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </div>

          {error ? (
            <div className="text-center text-red-500 py-8">{error}</div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array(4)
                .fill(0)
                .map((_, index) => (
                  <div key={index} className="bg-gray-200 rounded-lg h-64 animate-pulse"></div>
                ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featuredProducts.length > 0 ? (
                featuredProducts.map((product) => <ProductCard key={product.product_id} product={product} />)
              ) : (
                <p className="col-span-full text-center py-8 text-gray-500">No featured products available</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* New arrivals */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">New Arrivals</h2>
            <Link to="/products" className="text-sm font-medium flex items-center hover:underline">
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array(4)
                .fill(0)
                .map((_, index) => (
                  <div key={index} className="bg-gray-200 rounded-lg h-64 animate-pulse"></div>
                ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {newArrivals.length > 0 ? (
                newArrivals.map((product) => <ProductCard key={product.product_id} product={product} />)
              ) : (
                <p className="col-span-full text-center py-8 text-gray-500">No new arrivals available</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter section */}
      <section className="relative py-16 text-white min-h-[300px] flex items-center">
        {/* Background image with overlay */}
        <div className="absolute inset-0">
          <img
            src={newsletterImg || "/placeholder.svg"}
            alt="Newsletter background"
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => {
              console.error("Failed to load newsletter background image")
              e.currentTarget.style.display = "none"
              e.currentTarget.parentElement!.style.backgroundColor = "#000"
            }}
          />
          {/* Separate overlay div for better control */}
          <div className="absolute inset-0 bg-black opacity-70"></div>
        </div>

        {/* Content container - positioned above background */}
        <div className="relative z-10 container mx-auto px-4 text-center w-full">
          <h2 className="text-3xl font-bold mb-4">Join Our Newsletter</h2>
          <p className="max-w-md mx-auto mb-8">
            Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
          </p>
          <form className="max-w-md mx-auto flex" onSubmit={handleNewsletterSubmit}>
            <input
              type="email"
              placeholder="Your email address"
              className="flex-grow px-4 py-3 rounded-l-md text-black placeholder:text-gray-500 bg-white focus:outline-none"
              required
            />
            <button type="submit" className="bg-black text-white px-6 py-3 rounded-r-md font-medium hover:bg-gray-800">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
