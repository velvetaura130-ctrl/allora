
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Upload, Image as ImageIcon, CheckCircle } from "lucide-react";
import "../styles/Checkout.css";

export default function Checkout() {
  const { cartItems, cartTotal } = useCart();

  const [customer, setCustomer] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    deliveryMethod: "Home Delivery",
    paymentMethod: "Cash on Delivery",
  });

  const [receipt, setReceipt] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleReceipt = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be below 5MB.");
      return;
    }

    setReceipt(file);
    setReceiptPreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert("Your shopping bag is empty!");
      return;
    }

    if (
      customer.paymentMethod === "Bank Transfer" &&
      !receipt
    ) {
      alert("Please upload your bank transfer receipt.");
      return;
    }

    alert(
      "Your checkout details are ready. Order submission will be connected next."
    );
  };

  return (
    <>
      <Header />

      <main className="checkout-page">

        <div className="checkout-heading">
          <span>ALLORA • YOUR ORDER</span>
          <h1>Checkout</h1>
          <p>Almost there! Complete your details below.</p>
        </div>

        <div className="checkout-layout">

          <form className="checkout-form" onSubmit={handleSubmit}>

            {/* CUSTOMER INFORMATION */}

            <section className="checkout-card">
              <span className="checkout-number">01</span>
              <h2>Customer Information</h2>

              <label>Full Name</label>
              <input
                name="fullName"
                value={customer.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={customer.phone}
                onChange={handleChange}
                placeholder="07X XXX XXXX"
                required
              />
            </section>

            {/* DELIVERY METHOD */}

            <section className="checkout-card">
              <span className="checkout-number">02</span>
              <h2>Delivery Information</h2>

              <label>Select Delivery Method</label>

              <div className="delivery-options">

                <label className={`delivery-choice ${
                  customer.deliveryMethod === "Home Delivery" ? "selected" : ""
                }`}>
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value="Home Delivery"
                    checked={customer.deliveryMethod === "Home Delivery"}
                    onChange={handleChange}
                  />
                  <div>
                    <strong>Home Delivery</strong>
                    <p>Deliver your order to your doorstep.</p>
                  </div>
                </label>

                <label className={`delivery-choice ${
                  customer.deliveryMethod === "Store Pickup" ? "selected" : ""
                }`}>
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value="Store Pickup"
                    checked={customer.deliveryMethod === "Store Pickup"}
                    onChange={handleChange}
                  />
                  <div>
                    <strong>Store Pickup</strong>
                    <p>Collect your order from our store.</p>
                  </div>
                </label>

              </div>

              {customer.deliveryMethod === "Home Delivery" && (
                <div className="address-fields">
                  <div className="address-title">
                    <h3>Delivery Address</h3>
                    <span>Required</span>
                  </div>

                  <label>Full Address</label>
                  <textarea
                    name="address"
                    value={customer.address}
                    onChange={handleChange}
                    placeholder="House number, street, area..."
                    required
                  />

                  <label>City</label>
                  <input
                    name="city"
                    value={customer.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    required
                  />
                </div>
              )}

              {customer.deliveryMethod === "Store Pickup" && (
                <div className="pickup-message">
                  <CheckCircle size={20} />
                  <div>
                    <strong>Store Pickup Selected</strong>
                    <p>
                      No delivery address is required.
                      Store collection details will be shared after order confirmation.
                    </p>
                  </div>
                </div>
              )}

            </section>

            {/* PAYMENT METHOD */}

            <section className="checkout-card">
              <span className="checkout-number">03</span>
              <h2>Payment Method</h2>

              <label className={`payment-option ${
                customer.paymentMethod === "Cash on Delivery" ? "selected" : ""
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Cash on Delivery"
                  checked={customer.paymentMethod === "Cash on Delivery"}
                  onChange={handleChange}
                />

                <div>
                  <strong>Cash on Delivery</strong>
                  <p>Pay when your order arrives.</p>
                </div>
              </label>

              <label className={`payment-option ${
                customer.paymentMethod === "Bank Transfer" ? "selected" : ""
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Bank Transfer"
                  checked={customer.paymentMethod === "Bank Transfer"}
                  onChange={handleChange}
                />

                <div>
                  <strong>Bank Transfer</strong>
                  <p>Transfer the amount to our bank account.</p>
                </div>
              </label>

              {customer.paymentMethod === "Bank Transfer" && (
                <div className="bank-transfer-panel">

                  <div className="bank-heading">
                    <span>ALLORA</span>
                    <h3>Bank Account Details</h3>
                    <p>Please transfer the order amount to this account.</p>
                  </div>

                  <div className="bank-detail">
                    <span>Bank Name</span>
                    <strong>ADD BANK NAME</strong>
                  </div>

                  <div className="bank-detail">
                    <span>Account Holder</span>
                    <strong>ADD ACCOUNT HOLDER NAME</strong>
                  </div>

                  <div className="bank-detail">
                    <span>Account Number</span>
                    <strong>ADD ACCOUNT NUMBER</strong>
                  </div>

                  <div className="bank-detail">
                    <span>Branch</span>
                    <strong>ADD BRANCH NAME</strong>
                  </div>

                  <div className="bank-amount">
                    <span>Transfer Amount</span>
                    <strong>
                      LKR {cartTotal.toLocaleString("en-LK")}
                    </strong>
                  </div>

                  <div className="receipt-upload">
                    <h3>Upload Payment Receipt</h3>
                    <p>Upload a clear image of your bank transfer receipt.</p>

                    <label className="receipt-upload-box">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleReceipt}
                      />

                      {receiptPreview ? (
                        <div className="receipt-preview">
                          <img src={receiptPreview} alt="Payment receipt preview" />
                          <span>
                            <CheckCircle size={17} />
                            Receipt selected
                          </span>
                        </div>
                      ) : (
                        <>
                          <Upload size={28} />
                          <strong>Choose Receipt Image</strong>
                          <span>JPG, PNG • Maximum 5MB</span>
                        </>
                      )}
                    </label>
                  </div>

                </div>
              )}

            </section>

            <button
              type="submit"
              className="place-order-btn"
              disabled={cartItems.length === 0}
            >
              PLACE YOUR ORDER
            </button>

          </form>

          {/* ORDER SUMMARY */}

          <aside className="checkout-summary">
            <span>YOUR SELECTION</span>
            <h2>Order Summary</h2>

            {cartItems.length === 0 ? (
              <p>Your shopping bag is empty.</p>
            ) : (
              cartItems.map((item) => (
                <div className="checkout-product" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div>
                    <h3>{item.name}</h3>
                    <p>Quantity: {item.quantity}</p>
                    <strong>
                      LKR {(item.price * item.quantity).toLocaleString("en-LK")}
                    </strong>
                  </div>
                </div>
              ))
            )}

            <div className="checkout-total-row">
              <span>Subtotal</span>
              <strong>LKR {cartTotal.toLocaleString("en-LK")}</strong>
            </div>

            <div className="checkout-total-row">
              <span>Delivery</span>
              <strong>Calculated later</strong>
            </div>

            <div className="checkout-grand-total">
              <span>Total</span>
              <strong>LKR {cartTotal.toLocaleString("en-LK")}</strong>
            </div>

            <Link to="/cart" className="edit-cart-link">
              ← Edit Shopping Bag
            </Link>
          </aside>

        </div>
      </main>

      <Footer />
    </>
  );
}
