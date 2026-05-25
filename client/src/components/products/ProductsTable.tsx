"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { useState, useEffect } from "react"
import { Pencil, Eye, Loader2, Trash2 } from "lucide-react"
import { type Product, productAPI } from "../../services/api"
import { toast } from "sonner"
import DeleteConfirmationDialog  from "../products/DeleteConfirmationDialdog"

interface ProductsTableProps {
  searchQuery?: string
  onEdit: (product: Product) => void
  onView: (product: Product) => void
  onRefresh?: number
  currentPage?: number
  itemsPerPage?: number
  onTotalItemsChange?: (total: number) => void
}

/**
 * Products table component
 * - Shows product list with filtering and search
 * - Includes actions for editing and managing products
 */
function ProductsTable({ searchQuery = "", onEdit, onView, onRefresh, currentPage = 1, itemsPerPage = 10, onTotalItemsChange }: ProductsTableProps) {
  // State for products
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // State for delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)

  // Fetch products on component mount and when onRefresh changes or pagination changes
  useEffect(() => {
    fetchProducts()
  }, [onRefresh, currentPage, itemsPerPage, searchQuery])

  const handleEdit = (product: Product) => {
    // Update the URL with the product_id
    const url = new URL(window.location.href);
    url.searchParams.set("product_id", product.product_id.toString());
    window.history.pushState({}, "", url.toString());
  
    // Call the onEdit function passed as a prop
    onEdit(product);
  };

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Build URL with pagination and search params
      let url = `http://localhost/G59/server/api/products/read.php?page=${currentPage}&limit=${itemsPerPage}`
      if (searchQuery) {
        url += `&search=${encodeURIComponent(searchQuery)}`
      }

      const response = await fetch(url)
      const data = await response.json()
      
      //debug
      console.log("Fetched products response:", data)
      if (data.records) {
        setProducts(data.records)
        const total = data.totalProducts || data.records.length
        onTotalItemsChange?.(total)
        console.log("Products set:", data.records)
      } else {
        setError("Failed to fetch products: No records found in response")
        console.error("No records in response:", data)
      }
    } catch (error) {
      console.error("Error fetching products:", error)
      setError("Failed to load products. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  // Open delete confirmation dialog
  const openDeleteDialog = (product: Product) => {
    setProductToDelete(product)
    setDeleteDialogOpen(true)
  }

  // Delete product function
  const handleDelete = async () => {
    if (!productToDelete) return

    try {
      const response = await productAPI.delete(productToDelete.product_id)
      if (response.message) {
        toast.success("Product deleted successfully")
        // Remove the deleted product from the state
        setProducts(products.filter((product) => product.product_id !== productToDelete.product_id))
        // Close the dialog
        setDeleteDialogOpen(false)
        setProductToDelete(null)
        // Refresh the product list
        fetchProducts()
      } else {
        toast.error("Failed to delete product")
      }
    } catch (error) {
      console.error("Error deleting product:", error)
      toast.error("Failed to delete product. Please try again.")
      throw error // Rethrow to be caught by the dialog component
    }
  }

  // Determine product status based on stock
  const getProductStatus = (stock: number) => {
    if (stock <= 0) return { status: "Out of Stock", variant: "destructive" }
    if (stock < 10) return { status: "Low Stock", variant: "outline" }
    return { status: "In Stock", variant: "secondary" }
  }

  // Filter products based on search query
  const filteredProducts =
    searchQuery && products.length > 0
      ? products.filter(
          (product) =>
            product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (product.category_name && product.category_name.toLowerCase().includes(searchQuery.toLowerCase())),
        )
      : products

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Products ({filteredProducts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mr-2" />
              <span>Loading products...</span>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-destructive">
              <p>{error}</p>
              <Button variant="outline" className="mt-4" onClick={() => fetchProducts()}>
                Try Again
              </Button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No products found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => {
                  const { status, variant } = getProductStatus(product.stock)
                  return (
                    <TableRow key={product.product_id}>
                      {/* <TableCell>
                        <div className="w-12 h-12 rounded-md overflow-hidden border">
                          {product.image_url ? (
                            <img
                              src={product.image_url || "/placeholder.svg"}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                console.error("Image failed to load:", product.image_url)
                                e.currentTarget.onerror = null
                                e.currentTarget.src = "/placeholder.svg?height=48&width=48"
                              }}
                            />
                          ) : (
                            <div className="w-full h-full bg-muted flex items-center justify-center">
                              <ImageOff className="h-4 w-4 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                      </TableCell> */}
                      <TableCell>{product.product_id}</TableCell>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category_name || "Uncategorized"}</TableCell>
                      <TableCell>₱{Number(product.price).toFixed(2)}</TableCell>
                      <TableCell>{product.stock}</TableCell>
                      <TableCell>
                        <Badge variant={variant as any}>{status}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center gap-2">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleEdit(product)}>
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onView(product)}>
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">View</span>
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => openDeleteDialog(product)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        productName={productToDelete?.name || ""}
        onConfirm={handleDelete}
      />
    </>
  )
}

export default ProductsTable
