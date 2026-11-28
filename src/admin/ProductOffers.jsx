
import React, { useEffect, useState } from "react";

import {
  collection,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";

import { auth, db } from "../firebase";

import {
  Tag,
  Search,
  Percent,
  Trash2,
} from "lucide-react";

import "./ProductOffers.css";

export default function ProductOffers() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [discountType, setDiscountType] = useState("percentage");
  const [discountValue, setDiscountValue] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // =====================================
  // AUTH STATE
  // =====================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log(
        "Product Offers Admin:",
        user ? user.uid : "NOT LOGGED IN"
      );

      setCurrentAdmin(user);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // =====================================
  // LOAD PRODUCTS - REALTIME
  // =====================================

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const list = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setProducts(list);
        setLoading(false);
      },
      (error) => {
        console.error("Products loading error:", error);

        setMessage(
          `Unable to load products: ${error.code || error.message}`
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // =====================================
  // SELECTED PRODUCT
  // =====================================

  const selectedProduct = products.find(
    (product) => product.id === selectedId
  );

  const filteredProducts = products.filter((product) =>
    (product.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // =====================================
  // CALCULATE OFFER PRICE
  // =====================================

  const calculateOfferPrice = () => {
    if (!selectedProduct) return 0;

    const originalPrice = Number(selectedProduct.price || 0);
    const value = Number(discountValue);

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      originalPrice <= 0
    ) {
      return 0;
    }

    if (discountType === "percentage") {
      if (value >= 100) return 0;

      return Math.round(
        originalPrice - (originalPrice * value) / 100
      );
    }

    if (value >= originalPrice) return 0;

    return Math.round(originalPrice - value);
  };

  const offerPrice = calculateOfferPrice();

  // =====================================
  // APPLY OFFER
  // =====================================

  const handleApplyOffer = async (event) => {
    event.preventDefault();

    if (authLoading) {
      setMessage("Checking admin login...");
      return;
    }

    if (!currentAdmin) {
      setMessage("Admin session missing. Please login again.");
      return;
    }

    if (!selectedProduct) {
      setMessage("Please select a product.");
      return;
    }

    const value = Number(discountValue);
    const originalPrice = Number(selectedProduct.price || 0);

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      originalPrice <= 0
    ) {
      setMessage("Enter a valid discount value.");
      return;
    }

    if (discountType === "percentage" && value >= 100) {
      setMessage("Percentage must be less than 100.");
      return;
    }

    if (discountType === "fixed" && value >= originalPrice) {
      setMessage("Discount must be less than product price.");
      return;
    }

    const calculatedPrice =
      discountType === "percentage"
        ? Math.round(
            originalPrice - (originalPrice * value) / 100
          )
        : Math.round(originalPrice - value);

    try {
      setSaving(true);
      setMessage("");

      await currentAdmin.getIdToken(true);

      await updateDoc(
        doc(db, "products", selectedProduct.id),
        {
          discountPrice: calculatedPrice,
          offerActive: true,
          offerType: discountType,
          offerValue: value,
          updatedAt: serverTimestamp(),
        }
      );

      setMessage(
        `Offer applied successfully! New price: LKR ${calculatedPrice.toLocaleString("en-LK")}`
      );

      setDiscountValue("");

    } catch (error) {
      console.error("Offer save error:", error);

      setMessage(
        `Offer save failed: ${error.code || error.message}`
      );

    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // REMOVE OFFER
  // =====================================

  const handleRemoveOffer = async (productId) => {
    const confirmed = window.confirm(
      "Remove this product offer?"
    );

    if (!confirmed) return;

    if (!currentAdmin) {
      setMessage("Admin login required.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      await currentAdmin.getIdToken(true);

      await updateDoc(
        doc(db, "products", productId),
        {
          discountPrice: 0,
          offerActive: false,
          offerType: "",
          offerValue: 0,
          updatedAt: serverTimestamp(),
        }
      );

      setMessage("Offer removed successfully!");

    } catch (error) {
      console.error("Offer removal error:", error);

      setMessage(
        `Offer removal failed: ${error.code || error.message}`
      );

    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // FORMAT PRICE
  // =====================================

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-LK");

  // =====================================
  // ACTIVE OFFERS
  // =====================================

  const activeOffers = products.filter(
    (product) =>
      product.offerActive === true &&
      Number(product.discountPrice) > 0
  );

  // =====================================
  // UI
  // =====================================

  return (
    <section className="product-offers-admin">

      {/* HEADER */}

      <div className="offers-admin-header">

        <div>
          <span>ALLORA / ADMINISTRATION</span>

          <h1>Product Offers</h1>

          <p>
            Create and manage individual product discounts.
          </p>
        </div>

        <Percent size={38} strokeWidth={1.5} />

      </div>

      {/* MESSAGE */}

      {message && (
        <div className="offer-message">
          {message}
        </div>
      )}

      {/* AUTH STATUS */}

      {!authLoading && !currentAdmin && (
        <div className="offer-message">
          Admin is not logged in. Please login again.
        </div>
      )}

      {/* CREATE OFFER */}

      <div className="offer-form-card">

        <h2>
          <Percent size={20} />
          Create Product Offer
        </h2>

        <form
          className="offer-form"
          onSubmit={handleApplyOffer}
        >

          {/* SEARCH */}

          <label>Search Product</label>

          <div className="offer-search">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

          {/* SELECT PRODUCT */}

          <label>Select Product</label>

          <select
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setDiscountValue("");
            }}
            required
          >

            <option value="">
              Choose a product
            </option>

            {filteredProducts.map((product) => (
              <option
                key={product.id}
                value={product.id}
              >
                {product.name} — LKR {formatPrice(product.price)}
              </option>
            ))}

          </select>

          {/* SELECTED PRODUCT */}

          {selectedProduct && (

            <div className="offer-selected-product">

              {selectedProduct.image && (
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                />
              )}

              <div>

                <strong>
                  {selectedProduct.name}
                </strong>

                <p>
                  Original Price: LKR{" "}
                  {formatPrice(selectedProduct.price)}
                </p>

                {selectedProduct.offerActive === true && (
                  <p>
                    Current Offer: LKR{" "}
                    {formatPrice(selectedProduct.discountPrice)}
                  </p>
                )}

              </div>

            </div>

          )}

          {/* DISCOUNT TYPE */}

          <label>Discount Type</label>

          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value)}
          >

            <option value="percentage">
              Percentage Discount (%)
            </option>

            <option value="fixed">
              Fixed Amount Discount (LKR)
            </option>

          </select>

          {/* DISCOUNT VALUE */}

          <label>
            {discountType === "percentage"
              ? "Discount Percentage"
              : "Discount Amount (LKR)"}
          </label>

          <input
            type="number"
            min="1"
            step="1"
            placeholder={
              discountType === "percentage"
                ? "Example: 20"
                : "Example: 500"
            }
            value={discountValue}
            onChange={(e) =>
              setDiscountValue(e.target.value)
            }
            required
          />

          {/* OFFER PREVIEW */}

          {selectedProduct && discountValue && (

            <div className="offer-preview">

              <span>Offer Price Preview</span>

              <h2>
                LKR {formatPrice(offerPrice)}
              </h2>

              {offerPrice > 0 && (
                <p>
                  You save LKR{" "}
                  {formatPrice(
                    Number(selectedProduct.price) - offerPrice
                  )}
                </p>
              )}

            </div>

          )}

          {/* APPLY BUTTON */}

          <button
            type="submit"
            disabled={
              saving ||
              authLoading ||
              !currentAdmin ||
              !selectedProduct ||
              offerPrice <= 0
            }
          >
            {saving ? "Applying..." : "Apply Offer"}
          </button>

        </form>

      </div>

      {/* EXISTING OFFERS */}

      <div className="offer-form-card">

        <h2>
          <Tag size={20} />
          Product Offer List
        </h2>

        {loading ? (

          <p>Loading products...</p>

        ) : activeOffers.length === 0 ? (

          <div className="offer-list">
            <p>No active product offers.</p>
          </div>

        ) : (

          <div className="offer-list">

            {activeOffers.map((product) => (

              <div
                className="offer-list-item"
                key={product.id}
              >

                <div>

                  <strong>
                    {product.name}
                  </strong>

                  <p>
                    LKR {formatPrice(product.price)}
                    {" → "}
                    LKR {formatPrice(product.discountPrice)}
                  </p>

                  <span>
                    {product.offerType === "percentage"
                      ? `${product.offerValue}% OFF`
                      : `LKR ${formatPrice(product.offerValue)} OFF`}
                  </span>

                </div>

                <button
                  type="button"
                  disabled={saving || !currentAdmin}
                  onClick={() =>
                    handleRemoveOffer(product.id)
                  }
                  title="Remove offer"
                >
                  <Trash2 size={18} />
                </button>

              </div>

            ))}

          </div>

        )}

      </div>

    </section>
  );
}
