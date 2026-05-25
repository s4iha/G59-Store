import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import HomePage from "./pages/HomePage";
import ProductsPage from "../src/pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "../src/pages/CartPage";
import AccountPage from "../src/pages/CartPage";
import { CartProvider } from "./contexts/CartContext";
import { AuthProvider } from "./contexts/AuthContext"; // Remove useAuth here
import { Toaster } from "sonner";
import SuccessPage from "./pages/Success";
import AddressForm from "./pages/AddressForm";
import {ProtectedRoute} from "./contexts/ProtectedRoute";
/**
 * Main App component
 *
 * This is the root component that sets up routing and global providers
 */

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:product_id" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/success" element={<SuccessPage />} />
                <Route
                  path="/address-form"
                  element={

                      <AddressForm />
                  }
                />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
        <Toaster position="top-right" />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;