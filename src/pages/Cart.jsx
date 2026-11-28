
import React from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";

import "../styles/Cart.css";

export default function Cart() {
  const {
    cartItems,
    cartTotal,
    removeFromCart,
    updateQuantity,
  } = useCart();

  return (
    <>
      <Header />

      <main className="cart-page">
        <div className="cart-heading">
          <span>YOUR ALLORA COLLECTION</span>
          <h1>Shopping Bag</h1>
          <p>Your beautiful choices, all in one place.</p>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={55} />
            <h2>Your Bag is Empty</h2>
            <p>Discover something beautiful today.</p>
            <Link to="/" className="continue-shopping">
              CONTINUE SHOPPING
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-products">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div className="cart-item-info">
                    <span>{item.category}</span>
                    <h3>{item.name}</h3>
                    <strong>
                      LKR {item.price.toLocaleString("en-LK")}
                    </strong>

                    <div className="quantity-control">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={15} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>

                  <button
                    className="remove-item"
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Remove product"
                  >
                    <Trash2 size={19} />
                  </button>
                </article>
              ))}
            </div>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div>
                <span>Subtotal</span>
                <strong>
                  LKR {cartTotal.toLocaleString("en-LK")}
                </strong>
              </div>

              <div>
                <span>Delivery</span>
                <strong>Calculated later</strong>
              </div>

              <hr />

              <div className="cart-total">
                <span>Total</span>
                <strong>
                  LKR {cartTotal.toLocaleString("en-LK")}
                </strong>
              </div>

            <Link to="/checkout" className="checkout-btn">
  PROCEED TO CHECKOUT
</Link>

              <Link to="/" className="back-shopping">
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
