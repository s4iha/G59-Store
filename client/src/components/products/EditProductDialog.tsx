"use client"

// client/src/components/products/EditProductDialog.tsx

import { useState, useEffect, type ChangeEvent, type FormEvent } from "react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Textarea } from "../ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import {
  type Category,
  type Product,
  type ProductVariant,
  categoryAPI,
  productAPI,
  uploadProductImage,
} from "../../services/api"
import { Loader2, Upload, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent } from "../ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"
import { Checkbox } from "../ui/checkbox"

/**
 * Props for the ImageUpload component
 */
interface ImageUploadProps {
  currentImage?: string
  onImageUploaded: (url: string) => void
}

/**
 * Image upload component
 */
function ImageUpload({ currentImage, onImageUploaded }: ImageUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(currentImage || null)
  const [uploading, setUploading] = useState<boolean>(false)

  // Handle file selection
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const objectUrl = URL.createObjectURL(file)
      setPreview(objectUrl)
    }
  }

  // Handle upload
  const handleUpload = async () => {
    if (!selectedFile) return

    try {
      setUploading(true)
      const result = await uploadProductImage(selectedFile)
      onImageUploaded(result.url)
      toast.success("Image uploaded successfully")
    } catch (error) {
      console.error("Upload error:", error)
      toast.error("Failed to upload image")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 items-start gap-4">
        <Label htmlFor="image" className="text-right pt-2">
          Product Image
        </Label>
        <div className="col-span-3">
          <Input id="image" type="file" accept="image/*" onChange={handleFileChange} disabled={uploading} />
        </div>
      </div>

      {(preview || selectedFile) && (
        <div className="grid grid-cols-4 items-start gap-4">
          <div className="text-right pt-2">
            <span className="text-sm text-muted-foreground">Preview</span>
          </div>
          <div className="col-span-3">
            <img
              src={preview || "/placeholder.svg"}
              alt="Preview"
              className="h-40 w-auto object-contain border rounded-md"
            />
          </div>
        </div>
      )}

      {selectedFile && (
        <div className="grid grid-cols-4 items-center gap-4">
          <div></div>
          <div className="col-span-3">
            <Button type="button" onClick={handleUpload} disabled={uploading} className="flex items-center gap-2">
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>Upload Image</span>
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Props for the EditProductDialog component
 */
interface EditProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
  onSave: () => void
}

/**
 * Form data interface
 */
interface ProductFormData {
  product_id: string | number
  name: string
  description: string
  price: string | number
  category_id: string | number
  category_name?: string
  image_url: string
  stock: string | number
}

// Common size options
const sizeOptions = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "One Size"]

/**
 * Edit product dialog component
 * - Form for editing existing products
 * - Includes validation and submission handling
 */
function EditProductDialog({ open, onOpenChange, product, onSave }: EditProductDialogProps) {
  // State for form data
  const [formData, setFormData] = useState<ProductFormData>({
    product_id: "",
    name: "",
    description: "",
    price: "",
    category_id: "",
    image_url: "",
    stock: "",
  })

  // State for categories
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [saving, setSaving] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<string>("basic")
  const [variants, setVariants] = useState<ProductVariant[]>([])
  const [useVariants, setUseVariants] = useState<boolean>(false)
  const [loadingVariants, setLoadingVariants] = useState<boolean>(false)

  // Load product data when dialog opens
  useEffect(() => {
    if (product && open) {
      setFormData({
        product_id: product.product_id || "",
        name: product.name,
        description: product.description,
        price: product.price,
        category_id: product.category_id,
        category_name: product.category_name || "",
        image_url: product.image_url || "",
        stock: product.stock,
      })

      // Fetch variants for this product
      fetchProductVariants(product.product_id)
    }
  }, [product, open])

  // Fetch product variants
  const fetchProductVariants = async (productId: number | string) => {
    if (!productId) return

    try {
      setLoadingVariants(true)
      const fetchedVariants = await productAPI.getVariants(Number(productId))
      console.log("Fetched variants:", fetchedVariants);
      setVariants(fetchedVariants)
      setUseVariants(fetchedVariants.length > 0)
    } catch (error) {
      console.error("Error fetching variants:", error)
      toast.error("Failed to load product variants")
      setVariants([]); // Reset to an empty array on error
    } finally {
      setLoadingVariants(false)
    }
  }

  // Load categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        const response = await categoryAPI.getAll()
        setCategories(response.records || [])
      } catch (error) {
        console.error("Error fetching categories:", error)
        toast.error("Failed to load categories")
      } finally {
        setLoading(false)
      }
    }

    if (open) {
      fetchCategories()
    }
  }, [open])

  // Handle form input changes
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Handle category selection
  const handleCategoryChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      category_id: value,
    }))
  }

  // Handle image upload
  const handleImageUploaded = (url: string) => {
    setFormData((prev) => ({
      ...prev,
      image_url: url,
    }))
  }

  // Handle variants
  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        product_id: Number(formData.product_id),
        size: sizeOptions[0],
        color: "",
        stock: 0,
        price_adjustment: 0.0,
      },
    ])
  }

  const handleVariantChange = (index: number, field: string, value: string | number) => {
    setVariants((prev) =>
      prev.map((variant, i) =>
        i === index
          ? {
              ...variant,
              [field]: field === "price_adjustment" ? parseFloat(value as string).toFixed(2) : value, // Ensure price_adjustment is a number
            }
          : variant
      )
    );
  }

  const handleRemoveVariant = async (index: number) => {
    const variant = variants[index];

  if (variant.id) {
    try {
      // Log the variant ID being sent
      console.log("Deleting variant with ID:", variant.id);
      
      await productAPI.deleteVariant(variant.id); // Changed from product_id to variant.id
      
      toast.success("Variant removed");
      setVariants((prev) => prev.filter((_, i) => i !== index));
    } catch (error) {
      console.error("Error deleting variant:", error);
      toast.error("Failed to remove variant");
    }
  } else {
    // If it's a new variant (not saved to DB yet), just remove from state
    setVariants((prev) => prev.filter((_, i) => i !== index));
  }
};

  // Toggle variant usage
  const handleToggleVariants = () => {
    setUseVariants(!useVariants)
    if (!useVariants && variants.length === 0) {
      // Add a default variant when enabling variants
      handleAddVariant()
    }
  }

  // Calculate total stock from variants
  const calculateTotalStock = (): number => {
    if (!useVariants || variants.length === 0) {
      return Number.parseInt(formData.stock as string) || 0
    }
    return variants.reduce((total, variant) => total + (variant.stock || 0), 0)
  }

  // Handle form submission
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  // Basic validation
  if (!formData.name || !formData.category_id || !formData.price) {
    toast.error("Please fill in all required fields");
    return;
  }



  // Validate variants if using them
  if (useVariants && variants.length > 0) {
    const invalidVariants = variants.some((v) => !v.size || v.stock < 0);
    if (invalidVariants) {
      toast.error("Please fill in all variant details correctly");
      return;
    }
  }

  try {
    setSaving(true);

    // Update the product
    await productAPI.update({
      product_id: Number(formData.product_id),
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      stock: useVariants ? calculateTotalStock() : Number(formData.stock),
      category_name: formData.category_name || '',
      category_id: Number(formData.category_id),
      image_url: formData.image_url,
    });

    // Handle variants if using them
    if (useVariants) {
      await Promise.all(
        variants.map((variant) => {
          const variantToSave: ProductVariant = {
            ...variant,
            product_id: Number(formData.product_id),
          };

          if (!variant.id) {
            // New variant
            return productAPI.addVariant(variantToSave);
          } else {
            // Existing variant
            return productAPI.updateVariant(variantToSave);
          }
        })
      );
    }

    toast.success("Product updated successfully");
    onSave();
    onOpenChange(false);
  } catch (error) {
    console.error("Error updating product:", error);
    toast.error("Failed to update product");
  } finally {
    setSaving(false);
  }
};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Product</DialogTitle>
          <DialogDescription>Update the product details below.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">Basic Information</TabsTrigger>
              <TabsTrigger value="inventory">Inventory & Variants</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name*
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="col-span-3"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">
                  Category*
                </Label>
                {loading ? (
                  <div className="col-span-3 flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Loading categories...</span>
                  </div>
                ) : (
                  <Select value={String(formData.category_id)} onValueChange={handleCategoryChange}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={String(category.id)}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">
                  Base Price*
                </Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  className="col-span-3"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">
                  Description
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="col-span-3"
                  rows={3}
                />
              </div>

              <ImageUpload currentImage={formData.image_url} onImageUploaded={handleImageUploaded} />
            </TabsContent>

            <TabsContent value="inventory" className="space-y-4 py-4">
              <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="useVariants"
                  checked={useVariants}
                  onCheckedChange={(checked) => setUseVariants(!!checked)} // Convert to boolean
                />
                <Label htmlFor="useVariants">This product has multiple sizes/variants</Label>
              </div>
              </div>

              {loadingVariants ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  <span>Loading product variants...</span>
                </div>
              ) : !useVariants ? (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="stock" className="text-right">
                    Stock Quantity*
                  </Label>
                  <Input
                    id="stock"
                    name="stock"
                    type="number"
                    value={formData.stock}
                    onChange={handleChange}
                    className="col-span-3"
                    required
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Size Variants</h3>
                    <Button type="button" onClick={handleAddVariant} size="sm" className="flex items-center gap-1">
                      <Plus className="h-4 w-4" />
                      Add Size
                    </Button>
                  </div>

                  {variants.length === 0 ? (
  <p className="text-sm text-muted-foreground">
    No variants added yet. Add a size variant to manage inventory by size.
  </p>
) : (
  <div className="space-y-3">
    {variants.map((variant, index) => (
      <Card key={variant.id} className="overflow-hidden">
        <CardContent className="p-4">
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-3">
              <Label htmlFor={`variant-${index}-size`} className="mb-1 block">
                Size
              </Label>
              <Select
                value={variant.size}
                onValueChange={(value) => handleVariantChange(index, "size", value)}
              >
                <SelectTrigger id={`variant-${index}-size`}>
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  {sizeOptions.map((size) => (
                    <SelectItem key={size} value={size}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-3">
                <Label htmlFor={`variant-${index}-color`} className="mb-1 block">
                    Color
                </Label>
            <Input
            id={`variant-${index}-color`}
            value={variant.color || ""}
            onChange={(e) => handleVariantChange(index, "color", e.target.value)}
            placeholder="e.g., Red, Blue, Black"
            />
            </div>

            <div className="col-span-2">
              <Label htmlFor={`variant-${index}-stock`} className="mb-1 block">
                Stock
              </Label>
              <Input
                id={`variant-${index}-stock`}
                type="number"
                min="0"
                value={variant.stock}
                onChange={(e) =>
                  handleVariantChange(index, "stock", Number.parseInt(e.target.value) || 0)
                }
              />
            </div>

            <div className="col-span-2">
              <Label htmlFor={`variant-${index}-price`} className="mb-1 block">
                Price Adj.
              </Label>
              <Input
                id={`variant-${index}-price`}
                type="number"
                step="0.01"
                value={variant.price_adjustment}
                onChange={(e) =>
                  handleVariantChange(
                    index,
                    "price_adjustment",
                    Number.parseFloat(e.target.value) || 0,
                  )
                }
                placeholder="+/- amount"
              />
            </div>

            <div className="col-span-2 flex items-end justify-end">
              <Button
                type="button"
                variant="destructive"
                size="icon"
                onClick={() => handleRemoveVariant(index)}
                className="h-10 w-10"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    ))}

    <div className="mt-4 p-3 bg-muted rounded-md">
      <div className="flex justify-between items-center">
        <span className="font-medium">Total Stock:</span>
        <span className="font-bold">{calculateTotalStock()} item/s</span>
      </div>
    </div>
  </div>
)}
                </div>
              )}
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default EditProductDialog
