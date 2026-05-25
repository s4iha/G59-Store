import { useState, useEffect } from "react";
import { productAPI } from "@/services/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Product, ProductVariant } from "@/services/api";
import { Edit, ArrowUpDown, BarChart3 } from 'lucide-react';


interface ProductDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  onEdit: (product: Product) => void;
}

export default function ProductDetailsDialog({
  open,
  onOpenChange,
  product,
  onEdit,
}: ProductDetailsDialogProps) {
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(false);

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  useEffect(() => {
    const fetchVariants = async () => {
      if (!product?.product_id) return;
      
      try {
        setLoading(true);
        const data = await productAPI.getVariants(product.product_id);
        setVariants(data);
      } catch (error) {
        console.error("Error fetching variants:", error);
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchVariants();
    }
  }, [open, product?.product_id]);

  // Determine product status based on stock
  const getProductStatus = (stock: number) => {
    if (stock <= 0) return { status: "Out of Stock", variant: "destructive" };
    if (stock < 10) return { status: "Low Stock", variant: "outline" };
    return { status: "In Stock", variant: "secondary" };
  };

  if (!product) return null;

  const { status, variant } = getProductStatus(product.stock);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between ">
            <span className="text-2xl">Product Details</span>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="details" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="variants">Variants</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product image */}
              <div className="aspect-square rounded-md overflow-hidden border">
                {product.image_url ? (
                  <img
                    src={product.image_url || "/placeholder.svg"}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground">
                    No image available
                  </div>
                )}
              </div>

              {/* Product info */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold">{product.name}</h3>
                  <p className="text-muted-foreground">{product.category_name}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Price</p>
                    <p className="font-medium">₱{parseFloat(product.price.toString()).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Stock</p>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{product.stock}</p>
                      <Badge variant={variant as any}>{status}</Badge>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Created</p>
                    <p className="font-medium">{formatDate(product.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Updated</p>
                    <p className="font-medium">{formatDate(product.updated_at)}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="mt-1">{product.description || "No description available."}</p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="variants" className="pt-4">
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading variants...
              </div>
            ) : variants && variants.length > 0 ? (
              <div className="border rounded-md">
                <div className="grid grid-cols-4 p-3 border-b bg-muted/50 font-medium">
                  <div>Size</div>
                  <div>Color</div>
                  <div>Stock</div>
                  <div>Price Adjustment</div>
                </div>
                <div className="divide-y">
                  {variants.map((variant: ProductVariant) => (
                    <div key={variant.id} className="grid grid-cols-4 p-3">
                      <div>{variant.size || "N/A"}</div>
                      <div>{variant.color || "N/A"}</div>
                      <div>{variant.stock}</div>
                      <div>
                        {variant.price_adjustment > 0 ? "+" : ""}
                        ₱{parseFloat(variant.price_adjustment.toString()).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No variants available for this product.
              </div>
            )}
          </TabsContent>

        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
