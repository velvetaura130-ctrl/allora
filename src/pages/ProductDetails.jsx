
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useParams, useNavigate } from "react-router-dom";

import {
  Heart,
  ShoppingBag,
  ArrowLeft,
  Minus,
  Plus,
  Check,
  Truck,
  ShieldCheck,
  RotateCcw,
  Package,
  Share2,
  ChevronRight,
  MessageCircle,
  Zap,
  Copy,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";

import {
  doc,
  onSnapshot,
} from "firebase/firestore";

import { db } from "../firebase";
import { useCart } from "../context/CartContext";
import "../styles/ProductDetails.css";

/* ==========================================
   ALLORA CONFIGURATION
========================================== */

// Replace this with your official WhatsApp business number.
// Country code included. Digits only. No + or spaces.
const WHATSAPP_NUMBER = "94786353122";

/* ==========================================
   UNIVERSAL COPY FUNCTION
========================================== */

const copyText = async (text) => {
  // Modern browser clipboard
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    console.warn("Modern clipboard unavailable:", error);
  }

  // Fallback for older browsers
  try {
    const textArea = document.createElement("textarea");

    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";

    document.body.appendChild(textArea);

    textArea.focus();
    textArea.select();

    const successful = document.execCommand("copy");

    document.body.removeChild(textArea);

    return successful;
  } catch (error) {
    console.error("Fallback copy failed:", error);
    return false;
  }
};
export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const imageRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const [selectedImage, setSelectedImage] = useState("");
  const [imageLoaded, setImageLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    addToCart,
    toggleWishlist,
    wishlist = [],
  } = useCart();

  /* ==========================================
     REAL-TIME FIREBASE PRODUCT
  ========================================== */

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    setProduct(null);
    setError("");
    setQuantity(1);
    setAdded(false);
    setSelectedImage("");

    const productRef = doc(db, "products", id);

    const unsubscribe = onSnapshot(
      productRef,
      (productSnap) => {
        if (!productSnap.exists()) {
          setProduct(null);
          setError("Product not found.");
          setLoading(false);
          return;
        }

        const productData = {
          id: productSnap.id,
          ...productSnap.data(),
        };

        if (productData.status !== "Active") {
          setProduct(null);
          setError("This product is currently unavailable.");
        } else {
          setProduct(productData);
          setError("");
          setSelectedImage(
            productData.image ||
            productData.images?.[0] ||
            ""
          );
        }

        setLoading(false);
      },
      (err) => {
        console.error("Product details error:", err);
        setError("Unable to load product details.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [id]);

  /* ==========================================
     PRODUCT IMAGES
  ========================================== */

  const productImages = useMemo(() => {
    if (!product) return [];

    const images = [
      ...(Array.isArray(product.images)
        ? product.images
        : []),
      product.image,
    ];

    return [...new Set(
      images.filter(
        (image) => typeof image === "string" && image.trim()
      )
    )];
  }, [product]);

  /* ==========================================
     PRODUCT PRICE / STOCK / BADGES
  ========================================== */

  const {
    regularPrice,
    discountPrice,
    hasDiscount,
    displayPrice,
    discountPercentage,
    stock,
    outOfStock,
    isWishlisted,
    productTag,
  } = useMemo(() => {
    if (!product) {
      return {
        regularPrice: 0,
        discountPrice: 0,
        hasDiscount: false,
        displayPrice: 0,
        discountPercentage: 0,
        stock: 0,
        outOfStock: true,
        isWishlisted: false,
        productTag: "None",
      };
    }

    const regular = Number(product.price || 0);
    const discount = Number(product.discountPrice || 0);

    const discounted =
      regular > 0 &&
      discount > 0 &&
      discount < regular;

    const availableStock = Math.max(
      0,
      Number(product.stock ?? 0)
    );

    return {
      regularPrice: regular,
      discountPrice: discount,
      hasDiscount: discounted,
      displayPrice: discounted ? discount : regular,

      discountPercentage: discounted
        ? Math.round(
            ((regular - discount) / regular) * 100
          )
        : 0,

      stock: availableStock,
      outOfStock: availableStock <= 0,

      isWishlisted: wishlist.some(
        (item) => item.id === product.id
      ),

      productTag: product.tag || "None",
    };
  }, [product, wishlist]);

  /* ==========================================
     3D PRODUCT IMAGE MOVEMENT
  ========================================== */

  const handleImageMove = (event) => {
    if (!imageRef.current) return;

    // Avoid 3D movement on touch devices.
    if (event.pointerType !== "mouse") return;

    const rect = imageRef.current.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateY = ((x - centerX) / centerX) * 5;
    const rotateX = ((centerY - y) / centerY) * 5;

    imageRef.current.style.transform = `
      perspective(1100px)
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      scale3d(1.015, 1.015, 1.015)
    `;
  };

  const handleImageLeave = () => {
    if (!imageRef.current) return;

    imageRef.current.style.transform =
      "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)";
  };

  /* ==========================================
     ADD TO BAG
  ========================================== */

  const handleAddToCart = () => {
    if (!product || outOfStock) return;

    if (quantity > stock) {
      alert(`Only ${stock} items available.`);
      return;
    }

    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }

    setAdded(true);
  };

  /* ==========================================
     BUY NOW
  ========================================== */

  const handleBuyNow = () => {
    if (!product || outOfStock) return;

    if (quantity > stock) {
      alert(`Only ${stock} items available.`);
      return;
    }

    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }

    navigate("/checkout");
  };

  /* ==========================================
     WHATSAPP ORDER
  ========================================== */

  const handleWhatsAppOrder = () => {
    if (!product || outOfStock) return;

    if (quantity > stock) {
      alert(`Only ${stock} items available.`);
      return;
    }

    if (
      WHATSAPP_NUMBER.includes("X") ||
      !/^\d{8,15}$/.test(WHATSAPP_NUMBER)
    ) {
      alert(
        "Please add your official WhatsApp business number in ProductDetails.jsx first."
      );
      return;
    }

    const total = displayPrice * quantity;

    const message = [
      "Hello ALLORA!",
      "",
      "I would like to place an order.",
      "",
      `Product: ${product.name}`,
      `Category: ${product.category || "Cosmetics"}`,
      `Quantity: ${quantity}`,
      `Unit Price: LKR ${displayPrice.toLocaleString("en-LK")}`,
      `Total: LKR ${total.toLocaleString("en-LK")}`,
      "",
      `Product Link: ${window.location.href}`,
      "",
      "Please confirm availability and delivery details.",
    ].join("\n");

    const whatsappURL =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );
  };

  /* ==========================================
     SHARE PRODUCT
  ========================================== */

 /* ==========================================
   PREMIUM SHARE PRODUCT
========================================== */

const handleShare = async () => {
  const productURL = window.location.href;

  const shareData = {
    title: product?.name || "ALLORA",
    text: `Discover ${product?.name || "this beautiful product"} at ALLORA.`,
    url: productURL,
  };

  // Mobile / supported browsers
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      // User cancelled sharing
      if (error.name === "AbortError") return;

      console.warn("Native share unavailable:", error);
    }
  }

  // Desktop fallback: WhatsApp
  const whatsappShareURL =
    `https://api.whatsapp.com/send?text=${
      encodeURIComponent(
        `${shareData.text}\n${productURL}`
      )
    }`;

  const shareWindow = window.open(
    whatsappShareURL,
    "_blank"
  );

  // If popup is blocked, copy the link instead
  if (!shareWindow) {
    const success = await copyText(productURL);

    if (success) {
      alert("Product link copied! You can share it with anyone.");
    } else {
      alert("Unable to share. Please copy the product URL from your browser.");
    }
  }
};

  /* ==========================================
     COPY LINK
  ========================================== */

 /* ==========================================
   COPY PRODUCT LINK
========================================== */

const handleCopyLink = async () => {
  const productURL = window.location.href;

  const success = await copyText(productURL);

  if (success) {
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2500);
  } else {
    alert("Copy failed. Please copy the URL from your browser address bar.");
  }
};

  /* ==========================================
     LOADING
  ========================================== */

  if (loading) {
    return (
      <div className="details-message">
        <div className="details-loader"></div>
        <p>Discovering something beautiful...</p>
      </div>
    );
  }

  /* ==========================================
     ERROR
  ========================================== */

  if (error || !product) {
    return (
      <div className="details-message">
        <Package size={42} />

        <h2>{error || "Product not found"}</h2>

        <button
          onClick={() => navigate(-1)}
          type="button"
        >
          <ArrowLeft size={17} />
          Go Back
        </button>
      </div>
    );
  }

  /* ==========================================
     PRODUCT DETAILS PAGE
  ========================================== */

  return (
    <section className="product-details-page">

      {/* BREADCRUMB */}

      <div className="details-breadcrumb">
        <span onClick={() => navigate("/")}>
          Home
        </span>

        <ChevronRight size={14} />

        <span>
          {product.category || "Collection"}
        </span>

        <ChevronRight size={14} />

        <strong>{product.name}</strong>
      </div>

      {/* BACK BUTTON */}

      <button
        className="details-back"
        onClick={() => navigate(-1)}
        type="button"
      >
        <ArrowLeft size={17} />
        Back to Shopping
      </button>

      <div className="product-details-container">

        {/* ==================================
            PRODUCT GALLERY
        ================================== */}

        <div className="details-gallery">

          <div
            className="details-image"
            ref={imageRef}
            onPointerMove={handleImageMove}
            onPointerLeave={handleImageLeave}
          >

            {selectedImage ? (
              <img
                key={selectedImage}
                src={selectedImage}
                alt={product.name}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageLoaded(false)}
                style={{
                  opacity: imageLoaded ? 1 : 0.4,
                }}
              />
            ) : (
              <div className="details-image-empty">
                <ImageIcon size={50} />
                <p>Product image unavailable</p>
              </div>
            )}

            {/* ADMIN BADGE */}

            {productTag !== "None" && (
              <span
                className={`details-admin-badge badge-${String(
                  productTag
                ).toLowerCase()}`}
              >
                {productTag}
              </span>
            )}

            {/* STOCK BADGE */}

            {outOfStock && (
              <span className="details-stock-badge">
                OUT OF STOCK
              </span>
            )}

            {/* WISHLIST */}

            <button
              className={`details-image-wishlist ${
                isWishlisted ? "is-active" : ""
              }`}
              onClick={() => toggleWishlist(product)}
              type="button"
              aria-label="Add to wishlist"
            >
              <Heart
                size={21}
                fill={
                  isWishlisted ? "#b45b85" : "none"
                }
              />
            </button>

            {/* SHARE */}

            <button
              className="details-share"
              onClick={handleShare}
              type="button"
              aria-label="Share product"
            >
              <Share2 size={18} />
            </button>

            {/* CINEMATIC LABEL */}

            <div className="details-image-watermark">
              <Sparkles size={14} />
              ALLORA
            </div>

          </div>

          {/* MULTIPLE IMAGE THUMBNAILS */}

          {productImages.length > 1 && (
            <div className="details-thumbnails">

              {productImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  className={`details-thumbnail ${
                    selectedImage === image
                      ? "active"
                      : ""
                  }`}
                  onClick={() => {
                    setSelectedImage(image);
                    setImageLoaded(false);
                  }}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                  />
                </button>
              ))}

            </div>
          )}

          <div className="details-image-caption">
            <span>ALLORA</span>
            <span>CURATED WITH LOVE</span>
          </div>

          {/* IMAGE EFFECT HINT */}

          <div className="details-image-hint">
            <Sparkles size={14} />
            Explore the details
          </div>

        </div>

        {/* ==================================
            PRODUCT INFORMATION
        ================================== */}

        <div className="details-content">

          <div className="details-product-topline">

            <span className="details-category">
              {product.category ||
                "ALLORA COLLECTION"}
            </span>

            {productTag !== "None" && (
              <span className="details-small-tag">
                {productTag}
              </span>
            )}

          </div>

          <h1>{product.name}</h1>

          {/* PRICE */}

          <div className="details-price">

            <strong>
              LKR {displayPrice.toLocaleString("en-LK")}
            </strong>

            {hasDiscount && (
              <>
                <del>
                  LKR {regularPrice.toLocaleString("en-LK")}
                </del>

                <span className="details-discount-percent">
                  {discountPercentage}% OFF
                </span>
              </>
            )}

          </div>

          {hasDiscount && (
            <p className="details-saving">
              You save LKR{" "}
              {(regularPrice - discountPrice).toLocaleString("en-LK")}
            </p>
          )}

          {/* DIVIDER */}

          <div className="details-divider"></div>

          {/* DESCRIPTION */}

          <div className="details-description-section">

            <h3>Product Description</h3>

            <p className="details-description">
              {product.description ||
                "Discover this beautiful product from ALLORA. Carefully selected for your collection."}
            </p>

          </div>

          {/* STOCK */}

          <div className="details-stock">

            {outOfStock ? (
              <span className="stock-unavailable">
                <Package size={17} />
                Currently Out of Stock
              </span>
            ) : (
              <span className="stock-available">
                <Check size={17} />
                In Stock

                <span className="stock-count">
                  ({stock} available)
                </span>
              </span>
            )}

          </div>

          {/* QUANTITY */}

          {!outOfStock && (
            <div className="details-quantity">

              <span>Quantity</span>

              <div className="quantity-control">

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) =>
                      Math.max(1, prev - 1)
                    )
                  }
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) =>
                      Math.min(stock, prev + 1)
                    )
                  }
                  disabled={quantity >= stock}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>

              </div>

              <span className="details-max-stock">
                {stock} available
              </span>

            </div>
          )}

          {/* ==================================
              ADD TO BAG + WISHLIST
          ================================== */}

          <div className="details-actions">

            <button
              className="details-add-cart"
              onClick={handleAddToCart}
              disabled={outOfStock}
              type="button"
            >

              {added ? (
                <>
                  <Check size={19} />
                  ADDED TO BAG
                </>
              ) : outOfStock ? (
                "OUT OF STOCK"
              ) : (
                <>
                  <ShoppingBag size={19} />
                  ADD TO BAG
                </>
              )}

            </button>

            <button
              className={`details-wishlist ${
                isWishlisted ? "is-active" : ""
              }`}
              onClick={() => toggleWishlist(product)}
              type="button"
              aria-label="Toggle wishlist"
            >
              <Heart
                size={21}
                fill={
                  isWishlisted ? "#b45b85" : "none"
                }
              />
            </button>

          </div>

          {/* ADD SUCCESS */}

          {added && (
            <div className="details-success">

              <Check size={17} />

              <span>
                {quantity} item
                {quantity > 1 ? "s" : ""}
                {" "}added to your bag.
              </span>

              <button
                type="button"
                onClick={() => navigate("/cart")}
              >
                VIEW BAG
              </button>

            </div>
          )}

          {/* ==================================
              BUY NOW
          ================================== */}

          <button
            className="details-buy-now"
            onClick={handleBuyNow}
            disabled={outOfStock}
            type="button"
          >
            <Zap size={19} />
            BUY NOW
          </button>

          {/* ==================================
              WHATSAPP ORDER
          ================================== */}

          <button
            className="details-whatsapp"
            onClick={handleWhatsAppOrder}
            disabled={outOfStock}
            type="button"
          >
            <MessageCircle size={20} />
            CONFIRM ORDER VIA WHATSAPP
          </button>

          <p className="details-whatsapp-note">
            Contact our team to confirm your order and delivery details.
          </p>

          {/* COPY PRODUCT LINK */}

          <button
            className="details-copy-link"
            onClick={handleCopyLink}
            type="button"
          >
            {copied ? (
              <Check size={16} />
            ) : (
              <Copy size={16} />
            )}

            {copied
              ? "LINK COPIED"
              : "COPY PRODUCT LINK"}
          </button>

          {/* ==================================
              BENEFITS
          ================================== */}

          <div className="details-benefits">

            <div className="details-benefit">
              <Truck size={21} />

              <div>
                <strong>Delivery Information</strong>
                <span>
                  Delivery options shown at checkout
                </span>
              </div>
            </div>

            <div className="details-benefit">
              <ShieldCheck size={21} />

              <div>
                <strong>Secure Shopping</strong>
                <span>
                  Order details and support
                </span>
              </div>
            </div>

            <div className="details-benefit">
              <RotateCcw size={21} />

              <div>
                <strong>Customer Support</strong>
                <span>
                  Contact us for assistance
                </span>
              </div>
            </div>

          </div>

          {/* BRAND */}

          <div className="details-extra">

            <span>ALLORA</span>

            <p>BEAUTY IN EVERY DETAIL.</p>

          </div>

        </div>

      </div>

    </section>
  );
}
