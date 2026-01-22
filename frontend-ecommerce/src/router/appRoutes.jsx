import React, { lazy } from "react";
import { Navigate } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import AppLayout from "../components/AppLayout.jsx";

const LoginPage = lazy(() => import("../views/LoginPage.jsx"));
const ProductsPage = lazy(() => import("../views/Products/ProductsPage.jsx"));
const ProductDetailPage = lazy(() => import("../views/Products/ProductDetailPage.jsx"));
const CustomersPage = lazy(() => import("../views/Customers/CustomersPage.jsx"));
const CustomerDetailPage = lazy(() => import("../views/Customers/CustomerDetailPage.jsx"));
const OrdersPage = lazy(() => import("../views/Orders/OrdersPage.jsx"));
const ProfilePage = lazy(() => import("../views/Profile/ProfilePage.jsx"));
const OrderDetailPage = lazy(() => import("../views/Orders/OrderDetailPage.jsx"));
const NotFoundPage = lazy(() => import("../views/NotFoundPage.jsx"));

export const appRoutes = [
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/products" replace /> },
      { path: "products", element: <ProductsPage /> },
      { path: "products/:id", element: <ProductDetailPage /> },
      { path: "customers", element: <CustomersPage /> },
      { path: "customers/:id", element: <CustomerDetailPage /> },
      { path: "orders", element: <OrdersPage /> },
      { path: "profile", element: <ProfilePage /> },
      { path: "orders/:id", element: <OrderDetailPage /> }
    ]
  },
  { path: "*", element: <NotFoundPage /> }
];
