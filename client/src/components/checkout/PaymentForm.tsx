// components/checkout/PaymentForm.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { paymongoAPI } from "@/services/payment";
import { Loader2 } from 'lucide-react';
import { toast } from "sonner";

interface PaymentFormProps {
  amount: number;
  onSuccess: (paymentId: string) => void;
  onCancel: () => void;
}

export default function PaymentForm({ amount, onSuccess, onCancel }: PaymentFormProps) {
  const [paymentMethod, setPaymentMethod] = useState<string>("card");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    exp_month: "",
    exp_year: "",
    cvc: "",
  });
  const [billingDetails, setBillingDetails] = useState({
    name: "",
    email: "",
    phone: "",
    address: {
      line1: "",
      city: "",
      postal_code: "",
      country: "PH",
    },
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      if (parent === "address") {
        setBillingDetails(prev => ({
          ...prev,
          address: {
            ...prev.address,
            [child]: value
          }
        }));
      }
    } else if (name.includes("card_")) {
      const cardField = name.replace("card_", "");
      setCardDetails(prev => ({
        ...prev,
        [cardField]: value
      }));
    } else {
      setBillingDetails(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create payment intent
      const paymentIntent = await paymongoAPI.createPaymentIntent(
        amount,
        "G59 Merchandise Purchase"
      );

      // Create payment method
      let paymentMethodData;
      if (paymentMethod === "card") {
        paymentMethodData = await paymongoAPI.createPaymentMethod(
          "card",
          {
            card_number: cardDetails.number,
            exp_month: parseInt(cardDetails.exp_month),
            exp_year: parseInt(cardDetails.exp_year),
            cvc: cardDetails.cvc,
          },
          billingDetails
        );
      } else {
        // Handle other payment methods (GCash, GrabPay, etc.)
        paymentMethodData = await paymongoAPI.createPaymentMethod(
          paymentMethod,
          {},
          billingDetails
        );
      }

      // Attach payment method to payment intent
      const result = await paymongoAPI.attachPaymentIntent(
        paymentIntent.id,
        paymentMethodData.id
      );

      if (result.attributes.status === "succeeded") {
        toast.success("Payment successful!");
        onSuccess(result.id);
      } else if (result.attributes.status === "awaiting_next_action") {
        // Handle 3D Secure or redirect flows
        window.location.href = result.attributes.next_action.redirect.url;
      } else {
        toast.error("Payment failed. Please try again.");
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Payment processing failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Payment Details</CardTitle>
        <CardDescription>
          Complete your purchase securely with Paymongo
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Payment Method</Label>
            <RadioGroup
              value={paymentMethod}
              onValueChange={setPaymentMethod}
              className="grid grid-cols-2 gap-4"
            >
              <div className="flex items-center space-x-2 border rounded-md p-3">
                <RadioGroupItem value="card" id="card" />
                <Label htmlFor="card" className="flex-1 cursor-pointer">Credit/Debit Card</Label>
              </div>
              <div className="flex items-center space-x-2 border rounded-md p-3">
                <RadioGroupItem value="gcash" id="gcash" />
                <Label htmlFor="gcash" className="flex-1 cursor-pointer">GCash</Label>
              </div>
              <div className="flex items-center space-x-2 border rounded-md p-3">
                <RadioGroupItem value="grab_pay" id="grab_pay" />
                <Label htmlFor="grab_pay" className="flex-1 cursor-pointer">GrabPay</Label>
              </div>
              <div className="flex items-center space-x-2 border rounded-md p-3">
                <RadioGroupItem value="paymaya" id="paymaya" />
                <Label htmlFor="paymaya" className="flex-1 cursor-pointer">Maya</Label>
              </div>
            </RadioGroup>
          </div>

          {paymentMethod === "card" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="card_number">Card Number</Label>
                <Input
                  id="card_number"
                  name="card_number"
                  placeholder="1234 5678 9012 3456"
                  value={cardDetails.number}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="card_exp_month">Month</Label>
                  <Input
                    id="card_exp_month"
                    name="card_exp_month"
                    placeholder="MM"
                    maxLength={2}
                    value={cardDetails.exp_month}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="card_exp_year">Year</Label>
                  <Input
                    id="card_exp_year"
                    name="card_exp_year"
                    placeholder="YY"
                    maxLength={2}
                    value={cardDetails.exp_year}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="card_cvc">CVC</Label>
                  <Input
                    id="card_cvc"
                    name="card_cvc"
                    placeholder="123"
                    maxLength={4}
                    value={cardDetails.cvc}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                name="name"
                value={billingDetails.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={billingDetails.email}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                name="phone"
                value={billingDetails.phone}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address.line1">Address</Label>
              <Input
                id="address.line1"
                name="address.line1"
                value={billingDetails.address.line1}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="address.city">City</Label>
                <Input
                  id="address.city"
                  name="address.city"
                  value={billingDetails.address.city}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address.postal_code">Postal Code</Label>
                <Input
                  id="address.postal_code"
                  name="address.postal_code"
                  value={billingDetails.address.postal_code}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              `Pay ₱${amount.toFixed(2)}`
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}