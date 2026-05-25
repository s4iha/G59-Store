"use client"

import type React from "react"

import { Link } from "react-router-dom"
import { Facebook, Instagram, Twitter, Mail } from "lucide-react"

/**
 * Footer component
 *
 * Displays the site footer with links, newsletter signup, and social media
 */
export default function Footer() {
  // Handle newsletter signup
  const handleNewsletterSignup = (e: React.FormEvent) => {
    e.preventDefault()
    // Implement newsletter signup functionality
    console.log("Newsletter signup")
  }

  return (
    <footer className="bg-gray-100">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Shop info */}
          <div>
            <h3 className="text-lg font-bold mb-4">G59 Shop</h3>
            <p className="text-gray-600 mb-4">Your one-stop shop for high-quality G59 merchandise and apparel.</p>
            <div className="flex space-x-4">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-black"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-black"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-black"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Shop links */}
          <div>
            <h3 className="text-lg font-bold mb-4">Shop</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/products" className="text-gray-600 hover:text-black">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?category=new" className="text-gray-600 hover:text-black">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/products?category=sale" className="text-gray-600 hover:text-black">
                  Sale
                </Link>
              </li>
              <li>
                <Link to="/products?category=bestsellers" className="text-gray-600 hover:text-black">
                  Best Sellers
                </Link>
              </li>
            </ul>
          </div>

          {/* Help links */}
          <div>
            <h3 className="text-lg font-bold mb-4">Help</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/faq" className="text-gray-600 hover:text-black">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/shipping" className="text-gray-600 hover:text-black">
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-600 hover:text-black">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-gray-600 hover:text-black">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-lg font-bold mb-4">Newsletter</h3>
            <p className="text-gray-600 mb-4">
              Subscribe to get special offers, free giveaways, and new product announcements.
            </p>
            <form onSubmit={handleNewsletterSignup}>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-grow px-4 py-2 border border-r-0 rounded-l-md focus:outline-none focus:ring-1 focus:ring-black"
                  required
                />
                <button type="submit" className="bg-black text-white px-4 py-2 rounded-r-md hover:bg-gray-800">
                  <Mail className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-200 mt-12 pt-8 text-center text-gray-600">
          <p>© {new Date().getFullYear()} G59 Shop. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
