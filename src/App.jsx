
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

// ADMIN
import AdminLayout from "./admin/AdminLayout";
import AdminLogin from "./admin/AdminLogin";
import Products from "./admin/Products";
import AdminGallery from "./admin/Gallery";
import AdminCategories from "./admin/Categories";
import ProductOffers from "./admin/ProductOffers";

// CUSTOMER
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import ProductDetails from "./pages/ProductDetails";

// CONTEXT
import { CartProvider } from "./context/CartContext";

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>

          {/* CUSTOMER ROUTES */}

          <Route path="/" element={<Home />} />

          <Route
            path="/product/:id"
            element={<ProductDetails />}
          />

          <Route
            path="/cart"
            element={<Cart />}
          />

          <Route
            path="/checkout"
            element={<Checkout />}
          />


          {/* ADMIN LOGIN */}

          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          <Route
            path="/admin"
            element={<Navigate to="/admin/login" replace />}
          />


          {/* ADMIN LAYOUT */}

          <Route
            path="/admin"
            element={<AdminLayout />}
          >

            <Route
              index
              element={<Navigate to="products" replace />}
            />

            <Route
              path="products"
              element={<Products />}
            />

            <Route
              path="categories"
              element={<AdminCategories />}
            />

            <Route
              path="offers"
              element={<ProductOffers />}
            />

            <Route
              path="gallery"
              element={<AdminGallery />}
            />

          </Route>

        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
