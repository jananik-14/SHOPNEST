import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { NotificationProvider } from './context/NotificationContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Notification from './components/Notification';
import ProtectedRoute from './components/ProtectedRoute';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Restaurants from './pages/Restaurants';
import RestaurantDetails from './pages/RestaurantDetails';
import FoodMenu from './pages/FoodMenu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import MyOrders from './pages/MyOrders';
import OrderDetails from './pages/OrderDetails';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';
import CustomerDashboard from './pages/CustomerDashboard';
import SellerProducts from './pages/SellerProducts';
import SellerAddProduct from './pages/SellerAddProduct';
import SellerRestaurants from './pages/SellerRestaurants';
import SellerAddRestaurant from './pages/SellerAddRestaurant';
import SellerFoodMenu from './pages/SellerFoodMenu';
import SellerOrders from './pages/SellerOrders';

import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminRestaurants from './pages/AdminRestaurants';
import AdminFoodItems from './pages/AdminFoodItems';
import AdminOrders from './pages/AdminOrders';
import AdminUsers from './pages/AdminUsers';
import AdminReviews from './pages/AdminReviews';

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>
          <CartProvider>
            <Notification />
            <Routes>
              {/* Public Storefront Routes */}
              <Route path="/" element={<CustomerLayout><Home /></CustomerLayout>} />
              <Route path="/login" element={<CustomerLayout><Login /></CustomerLayout>} />
              <Route path="/register" element={<CustomerLayout><Register /></CustomerLayout>} />
              <Route path="/products" element={<CustomerLayout><Products /></CustomerLayout>} />
              <Route path="/products/:id" element={<CustomerLayout><ProductDetails /></CustomerLayout>} />
              <Route path="/restaurants" element={<CustomerLayout><Restaurants /></CustomerLayout>} />
              <Route path="/restaurants/:id" element={<CustomerLayout><RestaurantDetails /></CustomerLayout>} />
              <Route path="/restaurants/:id/menu" element={<CustomerLayout><FoodMenu /></CustomerLayout>} />
              <Route path="/cart" element={<CustomerLayout><Cart /></CustomerLayout>} />

              {/* Protected Customer Routes */}
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><Checkout /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/order-confirmation/:orderId"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><OrderConfirmation /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><MyOrders /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders/:orderId"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><OrderDetails /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><Wishlist /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><Profile /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><CustomerDashboard /></CustomerLayout>
                  </ProtectedRoute>
                }
              />

              {/* Seller Mode Routes (Same Customer Account) */}
              <Route
                path="/seller/products"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><SellerProducts /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seller/products/new"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><SellerAddProduct /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seller/products/:id/edit"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><SellerAddProduct /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seller/restaurants"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><SellerRestaurants /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seller/restaurants/new"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><SellerAddRestaurant /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seller/restaurants/:id/edit"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><SellerAddRestaurant /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seller/restaurants/:id/menu"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><SellerFoodMenu /></CustomerLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seller/orders"
                element={
                  <ProtectedRoute customerOnly>
                    <CustomerLayout><SellerOrders /></CustomerLayout>
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminLayout><AdminDashboard /></AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminLayout><AdminProducts /></AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/restaurants"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminLayout><AdminRestaurants /></AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/food-items"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminLayout><AdminFoodItems /></AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminLayout><AdminOrders /></AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminLayout><AdminUsers /></AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reviews"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminLayout><AdminReviews /></AdminLayout>
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </NotificationProvider>
    </BrowserRouter>
  );
}
