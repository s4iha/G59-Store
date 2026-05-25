import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function SuccessPage() {
  const [checkoutDetails, setCheckoutDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Get reference from URL query params or localStorage
    const params = new URLSearchParams(location.search);
    const urlRef = params.get('ref');
    const sessionData = localStorage.getItem('checkoutSession');

    console.log('URL Reference:', urlRef);
    console.log('Session Data:', sessionData);

    let orderRef = urlRef;

    if (!orderRef && sessionData) {
      try {
        const parsed = JSON.parse(sessionData);
        orderRef = parsed.reference;
      } catch (error) {
        console.error('Error parsing session data:', error);
      }
    }

    if (orderRef) {
      console.log('Order Reference:', orderRef);
      setCheckoutDetails({ reference: orderRef });

      // Store the order reference
      localStorage.setItem('orderReference', orderRef);

      // Show success message briefly then redirect
      setTimeout(() => {
        console.log('Redirecting to address form with ref:', orderRef);
        navigate(`/address-form?ref=${orderRef}`);
      }, 1500);

    } else {
      console.error('No order reference found');
      setLoading(false);
    }
  }, [navigate, location]);

  if (loading || !checkoutDetails) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="mb-8">
          <div className="inline-block">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-4">Payment Authorized</h1>
        <p className="text-gray-600 mb-4">Processing your order...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <div className="mb-8">
        <div className="inline-block text-green-600">
          <svg className="h-16 w-16" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        </div>
      </div>
      <h1 className="text-3xl font-bold mb-4">Payment Successful!</h1>
      <p className="text-gray-600 mb-8">Your payment has been authorized. Redirecting to complete your order...</p>
    </div>
  );
}
