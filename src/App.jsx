import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import AdminLogin from './admin/AdminLogin';
import CategoryManagement from './admin/CategoryManagement';
import Dashboard from './admin/Dashboard';
import ProductManagement from './admin/ProductManagement';
import RecommendationAnalytics from './admin/RecommendationAnalytics';
import ReviewManagement from './admin/ReviewManagement';
import SentimentAnalytics from './admin/SentimentAnalytics';
import UserManagement from './admin/UserManagement';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Comparison from './pages/Comparison';
import Home from './pages/Home';
import Login from './pages/Login';
import ProductDetails from './pages/ProductDetails';
import Products from './pages/Products';
import Profile from './pages/Profile';
import Recommendations from './pages/Recommendations';
import Register from './pages/Register';
import Reviews from './pages/Reviews';
import SentimentAnalysis from './pages/SentimentAnalysis';
import ShoppingHistory from './pages/ShoppingHistory';
import SmartBuyAnalyzer from './pages/SmartBuyAnalyzer';

function StorefrontShell({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">{children}</main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <Routes>
          {/* Customer Storefront Routes */}
          <Route path="/" element={<StorefrontShell><Home /></StorefrontShell>} />
          <Route path="/login" element={<StorefrontShell><Login /></StorefrontShell>} />
          <Route path="/register" element={<StorefrontShell><Register /></StorefrontShell>} />
          <Route path="/products" element={<StorefrontShell><Products /></StorefrontShell>} />
          <Route path="/products/:id" element={<StorefrontShell><ProductDetails /></StorefrontShell>} />
          <Route path="/reviews" element={<StorefrontShell><Reviews /></StorefrontShell>} />
          <Route path="/sentiment-analysis" element={<StorefrontShell><SentimentAnalysis /></StorefrontShell>} />
          <Route path="/recommendations" element={<StorefrontShell><Recommendations /></StorefrontShell>} />
          <Route path="/compare" element={<StorefrontShell><Comparison /></StorefrontShell>} />
          <Route path="/smartbuy" element={<StorefrontShell><SmartBuyAnalyzer /></StorefrontShell>} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <StorefrontShell><Profile /></StorefrontShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <StorefrontShell><ShoppingHistory /></StorefrontShell>
              </ProtectedRoute>
            }
          />

          {/* Admin Portal Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={<ProtectedRoute requireAdmin><Dashboard /></ProtectedRoute>}
          />
          <Route
            path="/admin/products"
            element={<ProtectedRoute requireAdmin><ProductManagement /></ProtectedRoute>}
          />
          <Route
            path="/admin/categories"
            element={<ProtectedRoute requireAdmin><CategoryManagement /></ProtectedRoute>}
          />
          <Route
            path="/admin/users"
            element={<ProtectedRoute requireAdmin><UserManagement /></ProtectedRoute>}
          />
          <Route
            path="/admin/reviews"
            element={<ProtectedRoute requireAdmin><ReviewManagement /></ProtectedRoute>}
          />
          <Route
            path="/admin/sentiment-analytics"
            element={<ProtectedRoute requireAdmin><SentimentAnalytics /></ProtectedRoute>}
          />
          <Route
            path="/admin/recommendation-analytics"
            element={<ProtectedRoute requireAdmin><RecommendationAnalytics /></ProtectedRoute>}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastContainer position="top-right" autoClose={3200} newestOnTop />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
