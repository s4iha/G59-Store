// client/src/pages/Products.jsx
"use client"

import { useState } from "react"
import { Plus } from 'lucide-react'
import { Button } from "../components/ui/button"
import PageHeader from "../components/PageHeader"
import ProductsTable from "../components/products/ProductsTable"
import AddProductDialog from "../components/products/AddProductDialog"
import EditProductDialog from "../components/products/EditProductDialog"
import { Product } from "@/services/api"
import ProductDetailsDialog from "@/components/products/ProductDetailsDialog"
import FilterDropdown from "../components/FilterDropdown"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../components/ui/pagination"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"

/**
 * Products page component
 * - Shows products table with filtering and search
 * - Add product functionality
 * - Edit product functionality
 * - Delete product functionality
 * - Pagination support
 */
function Products() {
  const [searchQuery, setSearchQuery] = useState<string>("")
  
  // State for dialogs
  const [isAddProductOpen, setIsAddProductOpen] = useState(false)
  const [isEditProductOpen, setIsEditProductOpen] = useState(false)
  const [isViewProductOpen, setIsViewProductOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  
  // State for refresh trigger
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Filter options
  const filterOptions = [
    { label: "Name", value: "name" },
    { label: "Product ID", value: "id" },
    { label: "Category", value: "category" },
    { label: "Price Range", value: "price" },
  ]

  // Handle filter change
  const handleFilterChange = (filter: string, value: string) => {
    console.log(`Filtering by ${filter}: ${value}`)
  }

  // Handle pagination
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
  }

  // Handle items per page change
  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number.parseInt(value))
    setCurrentPage(1)
  }

  // Handle edit product
  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product)
    setIsEditProductOpen(true)
  }

  // Handle view product
  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product)
    setIsViewProductOpen(true)
  }

  // Handle refresh
  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  // Get page numbers for pagination
  const getPageNumbers = () => {
    const pages = []
    const maxPages = 5
    let startPage = Math.max(1, currentPage - Math.floor(maxPages / 2))
    let endPage = Math.min(totalPages, startPage + maxPages - 1)

    if (endPage - startPage < maxPages - 1) {
      startPage = Math.max(1, endPage - maxPages + 1)
    }

    if (startPage > 1) pages.push(1)
    if (startPage > 2) pages.push("...")

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }

    if (endPage < totalPages - 1) pages.push("...")
    if (endPage < totalPages) pages.push(totalPages)

    return pages
  }

  return (
    <div className="flex flex-col sm:gap-4 sm:py-4">
      {/* Page header with title, search, and actions */}
      <PageHeader title="Products">
        <FilterDropdown options={filterOptions} onFilterChange={handleFilterChange} />
        <Button size="sm" className="h-9 gap-1" onClick={() => setIsAddProductOpen(true)}>
          <Plus className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Add Product</span>
        </Button>
      </PageHeader>

      {/* Main content */}
      <main className="p-4 sm:px-6 sm:py-0">
        {/* Products table */}
        <ProductsTable 
          searchQuery={searchQuery} 
          onEdit={handleEditProduct}
          onView={handleViewProduct}
          onRefresh={refreshTrigger}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onTotalItemsChange={(total) => {
            setTotalProducts(total)
            setTotalPages(Math.ceil(total / itemsPerPage))
          }}
        />

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Items per page:</span>
              <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Pagination>
              <PaginationContent>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    handlePageChange(currentPage - 1)
                  }}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                />

                {getPageNumbers().map((page, index) => (
                  <PaginationItem key={index}>
                    {page === "..." ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          handlePageChange(page as number)
                        }}
                        isActive={page === currentPage}
                      >
                        {page}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}

                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    handlePageChange(currentPage + 1)
                  }}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationContent>
            </Pagination>

            <div className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalProducts)} of {totalProducts} products
            </div>
          </div>
        )}
      </main>

      {/* Add product dialog */}
      <AddProductDialog 
        open={isAddProductOpen} 
        onOpenChange={setIsAddProductOpen} 
        onSave={handleRefresh}
      />

      {/* Edit product dialog */}
      <EditProductDialog
        open={isEditProductOpen}
        onOpenChange={setIsEditProductOpen}
        product={selectedProduct}
        onSave={handleRefresh}
      />

      {/* View product details dialog */}
      <ProductDetailsDialog
        open={isViewProductOpen}
        onOpenChange={setIsViewProductOpen}
        product={selectedProduct}
        onEdit={handleEditProduct}
      />
      
    </div>
  )
}

export default Products
