
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Heart,
  ShoppingBag,
  ArrowRight,
  Check,
  Sparkles,
  X,
  SlidersHorizontal,
  PackageCheck,
} from "lucide-react";

import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";

import { db } from "../firebase";
import { useCart } from "../context/CartContext";

import "../styles/ProductSection.css";

export default function ProductSection() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const {
    addToCart,
    toggleWishlist,
    wishlist = [],
    cartItems = [],
  } = useCart();

  const searchParams = new URLSearchParams(location.search);

  const selectedCategory = searchParams.get("category") || "";
  const selectedSubcategory = searchParams.get("subcategory") || "";

  const isFiltered = Boolean(
    selectedCategory && selectedSubcategory
  );

  // LOAD ACTIVE PRODUCTS
  useEffect(() => {
    setLoading(true);
    setError("");

    const productsQuery = query(
      collection(db, "products"),
      where("status", "==", "Active")
    );

    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        const productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        productList.sort((a, b) => {
          const dateA = a.createdAt?.toMillis?.() || 0;
          const dateB = b.createdAt?.toMillis?.() || 0;
          return dateB - dateA;
        });

        setProducts(productList);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Products loading error:", err);
        setError("Unable to load products. Please try again.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // AUTO SCROLL
  useEffect(() => {
    if (location.hash !== "#products") return;

    const timer = setTimeout(() => {
      document.getElementById("products")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [location.key, location.hash]);

  // RESET FILTER
  useEffect(() => {
    setActiveFilter("All");
  }, [location.search]);

  const openProductDetails = (productId) => {
    navigate(`/product/${productId}`);
  };

  // CATEGORY FILTER
  const categoryProducts = isFiltered
    ? products.filter(
        (product) =>
          product.category === selectedCategory &&
          product.subcategory === selectedSubcategory
      )
    : products;

  // FILTER OPTIONS
  const filters = [
    { name: "All", label: "All Products" },
    { name: "New Arrivals", label: "New Arrivals" },
    { name: "On Sale", label: "Special Offers" },
    { name: "Popular", label: "Best Sellers" },
  ];

  const filteredProducts = categoryProducts.filter((product) => {
    if (activeFilter === "New Arrivals") {
      return product.tag === "NEW";
    }

    if (activeFilter === "On Sale") {
      const price = Number(product.price || 0);
      const discount = Number(product.discountPrice || 0);

      return (
        product.offerActive === true &&
        discount > 0 &&
        discount < price
      );
    }

    if (activeFilter === "Popular") {
      return product.tag === "POPULAR";
    }

    return true;
  });

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-LK");

  const clearCategoryFilter = () => {
    navigate("/#products");
  };

  // TAG LABEL
  const getTagLabel = (tag) => {
    const labels = {
      NEW: "NEW",
      SALE: "SALE",
      POPULAR: "POPULAR",
      TRENDING: "TRENDING",
    };

    return labels[tag] || "";
  };

  return (
    <section className="products-section va-products" id="products">

      <div className="va-collection-top">
        <span className="va-collection-line"></span>

        <span className="va-collection-label">
          <Sparkles size={14} />
          THE ART OF BEAUTY
        </span>

        <span className="va-collection-line"></span>
      </div>

      {/* HEADING */}
      <div className="products-heading va-products-heading">
        <div className="va-heading-content">
          <span className="va-eyebrow">
            CURATED WITH LOVE
          </span>

          <h2>
            {isFiltered ? (
              <>
                Discover <em>{selectedSubcategory}</em>
              </>
            ) : (
              <>
                Your Beauty, <em>Your Way.</em>
              </>
            )}
          </h2>

          <p>
            {isFiltered
              ? `Explore our carefully selected ${selectedSubcategory} collection.`
              : "A little luxury, a little elegance. Discover beauty essentials made for your everyday glow."}
          </p>
        </div>

        <button
          className="view-all va-view-all"
          type="button"
          onClick={clearCategoryFilter}
        >
          EXPLORE ALL
          <ArrowRight size={16} />
        </button>
      </div>

      {/* CATEGORY BREADCRUMB */}
      {isFiltered && (
        <div className="products-filter-info va-filter-info">
          <span>
            {selectedCategory}
            <span className="va-breadcrumb-divider">/</span>
            {selectedSubcategory}
          </span>

          <button
            type="button"
            onClick={clearCategoryFilter}
          >
            <X size={14} />
            Clear collection
          </button>
        </div>
      )}

      {/* FILTER BAR */}
      {!isFiltered && (
        <div className="va-filter-wrapper">
          <div className="va-filter-title">
            <SlidersHorizontal size={15} />
            <span>EXPLORE</span>
          </div>

          <div className="products-filter-list va-filter-list">
            {filters.map((filter) => (
              <button
                type="button"
                key={filter.name}
                className={
                  activeFilter === filter.name ? "active" : ""
                }
                onClick={() => setActiveFilter(filter.name)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <span className="va-product-count">
            {filteredProducts.length} ITEMS
          </span>
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="products-message va-products-message">
          <div className="products-loader"></div>
          <p>Curating your beauty collection...</p>
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="products-message va-products-message">
          <ShoppingBag size={35} />
          <h3>Something went wrong</h3>
          <p>{error}</p>
        </div>
      )}

      {/* EMPTY */}
      {!loading && !error && filteredProducts.length === 0 && (
        <div className="products-message va-products-message">
          <div className="va-empty-icon">
            <PackageCheck size={34} />
          </div>

          <h3>
            {isFiltered
              ? "A New Collection Is Coming"
              : "Nothing Here Just Yet"}
          </h3>

          <p>
            {isFiltered
              ? "We're preparing something beautiful for this collection."
              : "Our next beauty favourites will be arriving soon."}
          </p>

          {activeFilter !== "All" && !isFiltered && (
            <button
              type="button"
              onClick={() => setActiveFilter("All")}
            >
              Explore all products
            </button>
          )}
        </div>
      )}

      {/* PRODUCT GRID */}
      {!loading && !error && filteredProducts.length > 0 && (
        <div className="products-grid va-products-grid">

          {filteredProducts.map((product, index) => {
            const isWishlisted = wishlist.some(
              (item) => item.id === product.id
            );

            const inCart = cartItems.some(
              (item) => item.id === product.id
            );

            const regularPrice = Number(product.price || 0);
            const discountPrice = Number(product.discountPrice || 0);

            const hasDiscount =
              product.offerActive === true &&
              discountPrice > 0 &&
              discountPrice < regularPrice;

            const displayPrice = hasDiscount
              ? discountPrice
              : regularPrice;

            const discountPercent =
              hasDiscount && regularPrice > 0
                ? Math.round(
                    ((regularPrice - discountPrice) /
                      regularPrice) * 100
                  )
                : 0;

            const outOfStock =
              Number(product.stock ?? 0) <= 0;

            const imageUrl =
              product.image || product.imageUrl || "";

            const tagLabel = getTagLabel(product.tag);

            return (
              <article
                className="product-card va-product-card"
                key={product.id}
                style={{ "--card-index": index }}
              >

                {/* IMAGE */}
                <div
                  className="product-image va-product-image"
                  role="button"
                  tabIndex={0}
                  onClick={() => openProductDetails(product.id)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" ||
                      event.key === " "
                    ) {
                      event.preventDefault();
                      openProductDetails(product.id);
                    }
                  }}
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name || "ALLORA product"}
                      loading="lazy"
                    />
                  ) : (
                    <div className="product-no-image">
                      <ShoppingBag size={35} />
                      <span>ALLORA</span>
                    </div>
                  )}

                  <div className="va-image-overlay"></div>

                  {/* MULTIPLE ADMIN BADGES */}
                  <div className="va-product-badges">
                    {tagLabel && (
                      <span
                        className={`va-product-tag va-tag-${product.tag.toLowerCase()}`}
                      >
                        {tagLabel}
                      </span>
                    )}

                    {hasDiscount && (
                      <span className="va-product-tag va-tag-discount">
                        {discountPercent}% OFF
                      </span>
                    )}

                    {outOfStock && (
                      <span className="va-product-tag va-tag-stock">
                        OUT OF STOCK
                      </span>
                    )}
                  </div>

                  {/* WISHLIST */}
                  <button
                    className="wishlist va-wishlist"
                    type="button"
                    aria-label="Toggle wishlist"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleWishlist(product);
                    }}
                  >
                    <Heart
                      size={18}
                      fill={isWishlisted ? "#B45B85" : "none"}
                      color={isWishlisted ? "#B45B85" : "currentColor"}
                    />
                  </button>

                  {/* QUICK ADD */}
                  <button
                    className="quick-add va-quick-add"
                    type="button"
                    disabled={outOfStock}
                    onClick={(event) => {
                      event.stopPropagation();

                      if (!outOfStock) {
                        addToCart({
                          ...product,
                          originalPrice: regularPrice,
                          price: displayPrice,
                        });
                      }
                    }}
                  >
                    {outOfStock ? (
                      "OUT OF STOCK"
                    ) : inCart ? (
                      <>
                        <Check size={15} />
                        ADD MORE
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={15} />
                        ADD TO BAG
                      </>
                    )}
                  </button>
                </div>

                {/* PRODUCT DETAILS */}
                <div className="product-info va-product-info">
                  <span className="product-category">
                    {product.category || "Beauty"}
                    {product.subcategory
                      ? ` / ${product.subcategory}`
                      : ""}
                  </span>

                  <h3
                    onClick={() => openProductDetails(product.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        openProductDetails(product.id);
                      }
                    }}
                  >
                    {product.name}
                  </h3>

                  <div className="product-prices va-product-prices">
                    <strong>
                      LKR {formatPrice(displayPrice)}
                    </strong>

                    {hasDiscount && (
                      <del>
                        LKR {formatPrice(regularPrice)}
                      </del>
                    )}
                  </div>

                  {hasDiscount && (
                    <span className="product-saving va-product-saving">
                      YOU SAVE LKR{" "}
                      {formatPrice(regularPrice - discountPrice)}
                    </span>
                  )}

                  <div className="va-card-bottom-line"></div>
                </div>

              </article>
            );
          })}

        </div>
      )}

      {/* BOTTOM BUTTON */}
      {!loading && !error && products.length > 0 && (
        <div className="products-bottom va-products-bottom">
          <span>BEAUTY IS IN THE DETAILS</span>

          <button
            type="button"
            onClick={clearCategoryFilter}
          >
            DISCOVER MORE
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </section>
  );
}
