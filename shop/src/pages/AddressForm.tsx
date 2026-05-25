"use client"

import { useState, useEffect, useRef } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { toast } from "sonner"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

// Import shadcn components
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "../../../client/src/components/ui/card"
import { Input } from "../../../client/src/components/ui/input"
import { Button } from "../../../client/src/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../../client/src/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../client/src/components/ui/select"
import { Toaster } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "../../../client/src/components/ui/alert"
import { Badge } from "../../../client/src/components/ui/badge"
import { MapPin, Home, Building, MapPinned, CheckCircle2, ShoppingBag, Truck, Shield, ArrowRight } from "lucide-react"

// Define the form schema with zod
const formSchema = z.object({
  customer_name: z.string().min(3, { message: "Full name is required" }),
  customer_email: z.string().email({ message: "Valid email is required" }),
  customer_phone: z.string().min(10, { message: "Valid phone number is required" }),
  city: z.string().min(2, { message: "City is required" }),
  country: z.string().min(2, { message: "Country is required" }),
  line1: z.string().min(5, { message: "Address line 1 is required" }),
  line2: z.string().optional(),
  postal_code: z.string().min(3, { message: "Postal code is required" }),
  state: z.string().min(2, { message: "State/Province is required" }),
})

const AddressForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderRef, setOrderRef] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const submissionAttempted = useRef(false)

  // Define form with React Hook Form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_name: "",
      customer_email: "",
      customer_phone: "",
      city: "",
      country: "PH",
      line1: "",
      line2: "",
      postal_code: "",
      state: "",
    },
  })

  useEffect(() => {
    // Get reference from URL or localStorage
    const params = new URLSearchParams(location.search)
    const urlRef = params.get("ref")
    const storedRef = localStorage.getItem("orderReference")

    console.log("URL Reference:", urlRef)
    console.log("Stored Reference:", storedRef)

    const orderReference = urlRef || storedRef;

    if (orderReference) {
    setOrderRef(orderReference);
    // Always store the reference we're using
    localStorage.setItem("orderReference", orderReference);
  } else {
    console.error("No order reference found");
    toast.error("No order reference found");
    navigate('/cart');
  }
  }, [location, navigate])

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Prevent duplicate submissions
    if (submissionAttempted.current || isSubmitting) {
      console.log("Submission already in progress, ignoring duplicate attempt")
      return
    }

    if (!orderRef) {
      toast.error("No order reference found")
      navigate('/cart')
      return
    }

    submissionAttempted.current = true
    setIsSubmitting(true)

    try {
      const payload = {
        order_reference: orderRef,
        ...values
      }

      console.log("Submitting payload:", payload)

      const response = await fetch("http://localhost/G59/server/api/orders/update_address.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const contentType = response.headers.get("content-type")
      let data;

      if (contentType?.includes("application/json")) {
        data = await response.json()
      } else {
        // If not JSON, log the response as text
        const text = await response.text()
        console.error("Non-JSON response:", text)
        throw new Error("Server returned invalid response format")
      }

      if (data.success) {
        toast.success("Address saved successfully!")
        localStorage.removeItem("orderReference")
        localStorage.removeItem("checkoutSession")
        navigate("/")
      } else {
        throw new Error(data.message || "Failed to save address")
      }
    } catch (error) {
      console.error("Error submitting address:", error)
      toast.error("Failed to save address", {
        description: error instanceof Error ? error.message : "Please try again",
      })
      submissionAttempted.current = false
    } finally {
      setIsSubmitting(false)
    }
  }

  // List of countries for the dropdown
  const countries = [
    { value: "PH", label: "Philippines" },
    { value: "US", label: "United States" },
    { value: "CA", label: "Canada" },
    { value: "SG", label: "Singapore" },
    { value: "JP", label: "Japan" },
    { value: "AU", label: "Australia" },
  ]

  return (
    <>
      <Toaster position="top-center" richColors />
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          {/* Progress/Step Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white font-semibold">
                  1
                </div>
                <span className="text-sm font-medium text-muted-foreground">Order Confirmation</span>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary bg-primary text-white font-semibold">
                  2
                </div>
                <span className="text-sm font-medium text-primary">Shipping Address</span>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-300 font-semibold text-slate-400">
                  3
                </div>
                <span className="text-sm font-medium text-muted-foreground">Delivery</span>
              </div>
            </div>
          </div>

          {orderRef && (
            <Alert className="mb-6 border-blue-200 bg-blue-50">
              <ShoppingBag className="h-4 w-4 text-blue-600" />
              <AlertTitle className="text-blue-900">Order Reference</AlertTitle>
              <AlertDescription className="text-blue-800">
                <div className="flex items-center justify-between">
                  <span>Order ID: <Badge variant="outline" className="ml-2">{orderRef}</Badge></span>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5 border-b">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Shipping Address</CardTitle>
                  <CardDescription>
                    Enter the delivery address for your order
                  </CardDescription>
                </div>
              </div>
            </CardHeader>


            <CardContent className="pt-6">
              {/* Address Type Info */}
              <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex gap-3">
                  <Truck className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-slate-900">Delivery Information</p>
                    <p className="text-slate-600 mt-1">We'll use this address to deliver your order. Make sure it's accurate to avoid delays.</p>
                  </div>
                </div>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Customer Information Section */}
                  <div className="space-y-4 pb-6 border-b">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                      <ShoppingBag className="h-4 w-4 text-primary" />
                      Your Information
                    </h3>
                    
                    <FormField
                      control={form.control}
                      name="customer_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name <span className="text-red-500">*</span></FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} className="h-11" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customer_email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address <span className="text-red-500">*</span></FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="john@example.com" {...field} className="h-11" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customer_phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number <span className="text-red-500">*</span></FormLabel>
                          <FormControl>
                            <Input placeholder="09123456789" {...field} className="h-11" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Street Address Section */}
                  <div className="space-y-4 pb-6 border-b">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                      <Home className="h-4 w-4 text-primary" />
                      Street Address
                    </h3>
                    
                    <FormField
                      control={form.control}
                      name="line1"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address Line 1 <span className="text-red-500">*</span></FormLabel>
                          <FormControl>
                            <Input placeholder="Street address, building number, P.O. box" {...field} className="h-11" />
                          </FormControl>
                          <FormDescription>Enter your complete street address</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="line2"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address Line 2</FormLabel>
                          <FormControl>
                            <Input placeholder="Apartment, suite, unit, floor (optional)" {...field} className="h-11" />
                          </FormControl>
                          <FormDescription>Apartment, suite, or other additional information</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* City & State Section */}
                  <div className="space-y-4 pb-6 border-b">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                      <MapPinned className="h-4 w-4 text-primary" />
                      City & Region
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>City <span className="text-red-500">*</span></FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Manila, Cebu" {...field} className="h-11" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="state"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>State/Province <span className="text-red-500">*</span></FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., National Capital Region" {...field} className="h-11" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Postal & Country Section */}
                  <div className="space-y-4 pb-6">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                      <Building className="h-4 w-4 text-primary" />
                      Country & Postal Code
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="country"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Country <span className="text-red-500">*</span></FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-11">
                                  <SelectValue placeholder="Select Country" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {countries.map((country) => (
                                  <SelectItem key={country.value} value={country.value}>
                                    {country.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="postal_code"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Postal Code <span className="text-red-500">*</span></FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., 1200" {...field} className="h-11" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3 pt-4">
                    <Button 
                      type="submit" 
                      className="w-full h-11 text-base font-semibold" 
                      disabled={isSubmitting}
                      size="lg"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-2">
                          <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Saving Address...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5" />
                          Complete Order
                        </div>
                      )}
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      onClick={() => navigate("/cart")} 
                      className="w-full h-11"
                      type="button"
                      disabled={isSubmitting}
                    >
                      Back to Cart
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>

            {/* Footer Info */}
            <CardFooter className="bg-slate-50 border-t flex flex-col gap-3">
              <div className="w-full space-y-2 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Your information is secure and encrypted</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Truck className="h-4 w-4 text-primary" />
                  <span>We'll send you tracking updates via email</span>
                </div>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  )
}

export default AddressForm
