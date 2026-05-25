// services/payment.ts
import { Product } from "./api";

// Define Paymongo types
interface PaymongoPaymentMethod {
  id: string;
  type: string;
  attributes: {
    type: "card" | "gcash" | "grab_pay" | "paymaya";
    details: any;
    billing: any;
    created_at: number;
    updated_at: number;
  };
}

interface PaymongoPaymentIntent {
  id: string;
  type: string;
  attributes: {
    amount: number;
    currency: string;
    description: string;
    statement_descriptor: string;
    status: string;
    client_key: string;
    created_at: number;
    updated_at: number;
  };
}

// Paymongo API service
export const paymongoAPI = {
  // Create a payment intent
  createPaymentIntent: async (amount: number, description: string) => {
    try {
      const response = await fetch('https://api.paymongo.com/v1/payment_intents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${btoa(process.env.PAYMONGO_SECRET_KEY || '')}`
        },
        body: JSON.stringify({
          data: {
            attributes: {
              amount: amount * 100, // Convert to cents
              currency: 'PHP',
              description,
              statement_descriptor: 'G59 MERCH',
              payment_method_allowed: ['card', 'gcash', 'grab_pay', 'paymaya'],
              payment_method_options: {
                card: { request_three_d_secure: 'automatic' }
              }
            }
          }
        })
      });

      const data = await response.json();
      return data.data as PaymongoPaymentIntent;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  },

  // Create a payment method
  createPaymentMethod: async (type: string, details: any, billingInfo: any) => {
    try {
      const response = await fetch('https://api.paymongo.com/v1/payment_methods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${btoa(process.env.PAYMONGO_SECRET_KEY || '')}`
        },
        body: JSON.stringify({
          data: {
            attributes: {
              type,
              details,
              billing: billingInfo
            }
          }
        })
      });

      const data = await response.json();
      return data.data as PaymongoPaymentMethod;
    } catch (error) {
      console.error('Error creating payment method:', error);
      throw error;
    }
  },

  // Attach payment method to payment intent
  attachPaymentIntent: async (paymentIntentId: string, paymentMethodId: string) => {
    try {
      const response = await fetch(`https://api.paymongo.com/v1/payment_intents/${paymentIntentId}/attach`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${btoa(process.env.PAYMONGO_SECRET_KEY || '')}`
        },
        body: JSON.stringify({
          data: {
            attributes: {
              payment_method: paymentMethodId
            }
          }
        })
      });

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error attaching payment method:', error);
      throw error;
    }
  }
};

// Helper function to calculate order total
export const calculateOrderTotal = (items: { product: Product; quantity: number }[]): number => {
  return items.reduce((total, item) => {
    return total + (item.product.price * item.quantity);
  }, 0);
};