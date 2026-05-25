"use client"

import type React from "react"

import { useState } from "react"
import { Link } from "react-router-dom"
import { ShoppingCart, User, Search, Menu, X } from "lucide-react"
import { useCart } from "../../contexts/CartContext"
import { useAuth } from "../../contexts/AuthContext"

/**
 * Navbar component
 *
 * Displays the main navigation bar with logo, search, cart, and user menu
 */
export default function Navbar() {
  const { cartItems } = useCart()
  const { user } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  // Calculate total items in cart
  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  // Handle search form submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Implement search functionality
    console.log("Searching for:", searchQuery)
  }

  // Toggle mobile menu
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Top bar with announcement */}
      <div className="bg-black text-white text-center py-2 text-sm">Free shipping on orders over ₱1,000</div>

      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="text-2xl font-bold">
            <img src="/images/logo.jpg" alt="G59" className="h-8" />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8 ">
            <Link to="/" className="text-gray-700 hover:text-black">
              Home
            </Link>
            <Link to="/products" className="text-gray-700 hover:text-black">
              Products
            </Link>

          </nav>

          {/* Search, Cart, Account */}
          <div className="hidden md:flex items-center space-x-4">

            {/* Cart */}
            <Link to="/cart" className="relative">
              <ShoppingCart className="h-6 w-6 text-gray-700 hover:text-black" />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>

            {/* Account */}
            <Link to={user ? "/account" : "/login"}>
              <User className="h-6 w-6 text-gray-700 hover:text-black" />
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button onClick={toggleMenu} className="text-gray-700">
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col space-y-4">
              <Link to="/" className="text-gray-700 hover:text-black">
                Home
              </Link>
              <Link to="/products" className="text-gray-700 hover:text-black">
                Products
              </Link>
              <Link to="/products?category=new" className="text-gray-700 hover:text-black">
                New Arrivals
              </Link>
              <Link to="/products?category=sale" className="text-gray-700 hover:text-black">
                Sale
              </Link>

              {/* Mobile search */}
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full pl-8 pr-4 py-2 border rounded-full text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              </form>

              <div className="flex space-x-4 pt-2">
                <Link to="/cart" className="flex items-center">
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  <span>Cart ({cartItemCount})</span>
                </Link>
                <Link to={user ? "/account" : "/login"} className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  <span>{user ? "Account" : "Login"}</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
