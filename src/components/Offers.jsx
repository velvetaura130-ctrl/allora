
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";

import {
  ArrowRight,
  Sparkles,
  Tag,
  ShoppingBag,
} from "lucide-react";

import { db } from "../firebase";
import "../styles/Offers.css";

export default function Offers() {
  const navigate = useNavigate();

  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // LOAD ADMIN ADDED PRODUCT OFFERS
  // =====================================

  useEffect(() => {
    const offersQuery = query(
      collection(db, "products"),
      where("offerActive", "==", true),
      where("status", "==", "Active")
    );

    const unsubscribe = onSnapshot(
      offersQuery,
      (snapshot) => {
        const offerList = snapshot.docs
          .map((item) => ({
            id: item.id,
            ...item.data(),
          }))
          .filter((product) => {
            const originalPrice = Number(product.price || 0);
            const offerPrice = Number(product.discountPrice || 0);

            return (
              product.offerActive === true &&
              originalPrice > 0 &&
              offerPrice > 0 &&
              offerPrice < originalPrice
            );
          })
          .sort((a, b) => {
            const discountA =
              (Number(a.price) - Number(a.discountPrice)) /
              Number(a.price);

            const discountB =
              (Number(b.price) - Number(b.discountPrice)) /
              Number(b.price);

            return discountB - discountA;
          });

        setOffers(offerList);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Offers loading error:", err);
        setError("Unable to load offers. Please try again later.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // =====================================
  // PRICE FORMAT
  // =====================================

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-LK");
  };

  // =====================================
  // DISCOUNT CALCULATION
  // =====================================

  const getDiscount = (product) => {
    const originalPrice = Number(product.price || 0);
    const offerPrice = Number(product.discountPrice || 0);

    if (originalPrice <= 0 || offerPrice <= 0) return 0;

    return Math.round(
      ((originalPrice - offerPrice) / originalPrice) * 100
    );
  };

  // =====================================
  // OPEN PRODUCT DETAILS
  // =====================================

  const openProduct = (id) => {
    navigate(`/product/${id}`);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================
  // SCROLL TO OFFERS
  // =====================================

  const scrollToOffers = () => {
    document
      .getElementById("live-product-offers")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* =====================================
          ORIGINAL PREMIUM OFFERS BANNER
      ===================================== */}

      <section className="offers-banner">

        <div className="offers-content">

          <span className="offers-label">
            <Sparkles size={14} />
            EXCLUSIVE COLLECTION
          </span>

          <h2>
            Special Offers
            <br />
            <span>Just For You</span>
          </h2>

          <p>
            Discover beautiful collections and enjoy
            something special with ALLORA.
          </p>

          <button
            className="offers-btn"
            onClick={scrollToOffers}
          >
            EXPLORE OFFERS
            <ArrowRight size={18} />
          </button>

          <small>BEAUTY • STYLE • SWEETS</small>

        </div>

        <div className="offers-visual">

          <div className="offers-glow"></div>

          <div className="offers-circle">
            <span>ALLORA</span>
            <strong>Special</strong>
            <strong>Moments</strong>
            <small>EXCLUSIVE OFFERS</small>
          </div>

          <div className="offers-tag">
            <span>DISCOVER</span>
            <strong>MORE</strong>
          </div>

        </div>

        <div className="offers-decoration offers-decoration-one"></div>
        <div className="offers-decoration offers-decoration-two"></div>

      </section>

      {/* =====================================
          LIVE ADMIN PRODUCT OFFERS
      ===================================== */}

      <section
        className="live-product-offers"
        id="live-product-offers"
      >

        <div className="live-offers-heading">

          <span>
            <Sparkles size={15} />
            SPECIAL DEALS
          </span>

          <h2>Exclusive Offers</h2>

          <p>
            Discover your favourite products at special prices.
          </p>

        </div>

        {/* LOADING */}

        {loading && (
          <div className="offers-empty">
            <div className="offers-loader"></div>
            <p>Loading special offers...</p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="offers-empty">
            <Tag size={30} />
            <h3>Something Went Wrong</h3>
            <p>{error}</p>
          </div>
        )}

        {/* NO OFFERS */}

        {!loading && !error && offers.length === 0 && (
          <div className="offers-empty">
            <Tag size={35} />

            <h3>New Offers Coming Soon</h3>

            <p>
              Stay tuned for exclusive ALLORA deals.
            </p>
          </div>
        )}

        {/* PRODUCT OFFERS */}

        {!loading && !error && offers.length > 0 && (

          <div className="live-offers-grid">

            {offers.map((product) => (

              <article
                className="live-offer-card"
                key={product.id}
                onClick={() => openProduct(product.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();
                    openProduct(product.id);
                  }
                }}
              >

                {/* PRODUCT IMAGE */}

                <div className="live-offer-image">

                  <img
                    src={product.image || product.imageUrl || ""}
                    alt={product.name || "Product"}
                    loading="lazy"
                  />

                  <span className="live-offer-badge">
                    {getDiscount(product)}% OFF
                  </span>

                </div>

                {/* PRODUCT INFORMATION */}

                <div className="live-offer-info">

                  <span className="live-offer-category">
                    {product.category || "ALLORA"}
                  </span>

                  <h3>
                    {product.name}
                  </h3>

                  {/* PRICE */}

                  <div className="live-offer-prices">

                    <strong>
                      LKR {formatPrice(product.discountPrice)}
                    </strong>

                    <del>
                      LKR {formatPrice(product.price)}
                    </del>

                  </div>

                  {/* VIEW PRODUCT */}

                  <span className="live-offer-view">
                    VIEW PRODUCT
                    <ArrowRight size={15} />
                  </span>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>
    </>
  );
}
