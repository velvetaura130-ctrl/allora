
import React, { useEffect, useState } from "react";

import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  Sparkles,
  LayoutGrid,
} from "lucide-react";

import {
  collection,
  onSnapshot,
} from "firebase/firestore";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { db } from "../firebase";
import { useCart } from "../context/CartContext";

import "../styles/Header.css";

export default function Header() {
  const { cartCount } = useCart();

  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [searchMessage, setSearchMessage] = useState("");

  const [categories, setCategories] = useState([]);

  // =====================================
  // LOAD FIREBASE CATEGORIES
  // =====================================

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const categoryList = snapshot.docs
          .map((item) => ({
            id: item.id,
            ...item.data(),
          }))
          .filter((category) => category.isActive === true)
          .sort(
            (a, b) =>
              Number(a.sortOrder || 0) -
              Number(b.sortOrder || 0)
          );

        setCategories(categoryList);
      },
      (error) => {
        console.error("Header categories error:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  // =====================================
  // MOBILE BODY SCROLL CONTROL
  // =====================================

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // =====================================
  // CLOSE MENU ON ESCAPE
  // =====================================

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setCategoriesOpen(false);
        setSearchOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // =====================================
  // SCROLL TO SECTION
  // =====================================

  const scrollToSection = (selector) => {
    setMenuOpen(false);
    setCategoriesOpen(false);

    const scroll = () => {
      const section = document.querySelector(selector);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    };

    if (location.pathname !== "/") {
      navigate("/");

      setTimeout(scroll, 500);
      return;
    }

    setTimeout(scroll, 100);
  };

  // =====================================
  // CATEGORY CLICK
  // =====================================

  const handleCategoryClick = (category) => {
    setCategoriesOpen(false);
    setMenuOpen(false);

    if (location.pathname !== "/") {
      navigate("/");

      setTimeout(() => {
        document
          .querySelector(".luxury-categories")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 500);

      return;
    }

    document
      .querySelector(".luxury-categories")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  // =====================================
  // SPECIAL OFFERS
  // =====================================

  const handleOffersClick = () => {
    scrollToSection(".offers-banner");
  };

  // =====================================
  // SEARCH
  // =====================================

  const handleSearch = (event) => {
    event.preventDefault();

    const search = searchText.trim().toLowerCase();

    if (!search) {
      setSearchMessage("Please enter a product name.");
      return;
    }

    const performSearch = () => {
      const items = document.querySelectorAll(
        ".product-card, .subcategory-card, .gallery-card"
      );

      const match = Array.from(items).find((item) =>
        item.innerText.toLowerCase().includes(search)
      );

      if (match) {
        match.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        setSearchMessage("Product found!");
      } else {
        setSearchMessage(
          "No matching product found on this page."
        );
      }
    };

    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(performSearch, 600);
      return;
    }

    performSearch();
  };

  // =====================================
  // CATEGORY NAME
  // =====================================

  const getCategoryName = (category) => {
    return category.name || "Category";
  };

  // =====================================
  // HEADER UI
  // =====================================

  return (
    <>
      <header className="header va-header">

        {/* ANNOUNCEMENT BAR */}

        <div className="header-top va-header-top">
          <p>
            <Sparkles size={13} />
            DISCOVER YOUR BEAUTY & HAPPINESS
            <Sparkles size={13} />
          </p>
        </div>

        {/* MAIN HEADER */}

        <div className="header-main va-header-main">

          {/* MOBILE MENU BUTTON */}

          <button
            className="menu-btn"
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={23} />
          </button>

          {/* LOGO */}

          <Link
            to="/"
            className="logo va-logo"
            onClick={() => {
              setCategoriesOpen(false);
              setMenuOpen(false);
              setSearchOpen(false);
            }}
          >
            <span className="va-logo-name">
              ALLORA
            </span>

            <small>
              BEAUTY · STYLE · LUXURY
            </small>
          </Link>

          {/* DESKTOP NAVIGATION */}

          <nav className="nav-links va-main-navigation">

            <Link
              to="/"
              className={
                location.pathname === "/" && !location.search
                  ? "va-nav-active"
                  : ""
              }
            >
              Home
            </Link>

            {/* CATEGORY DROPDOWN */}

            <div
              className="va-category-nav"
              onMouseEnter={() => setCategoriesOpen(true)}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                className="va-category-trigger"
                onClick={() =>
                  setCategoriesOpen(!categoriesOpen)
                }
                aria-expanded={categoriesOpen}
              >
                Categories

                <ChevronDown
                  size={15}
                  className={
                    categoriesOpen
                      ? "va-chevron-open"
                      : ""
                  }
                />
              </button>

              {categoriesOpen && (
                <div className="va-category-dropdown">

                  <div className="va-dropdown-heading">
                    <span>EXPLORE OUR WORLD</span>
                    <h3>Shop by Category</h3>
                  </div>

                  {categories.length > 0 ? (
                    <div className="va-dropdown-list">

                      {categories.map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() =>
                            handleCategoryClick(category)
                          }
                        >
                          <span className="va-dropdown-category-icon">
                            {category.icon || (
                              <LayoutGrid size={17} />
                            )}
                          </span>

                          <span className="va-dropdown-category-name">
                            {getCategoryName(category)}
                          </span>

                          <ArrowRight size={14} />
                        </button>
                      ))}

                    </div>
                  ) : (
                    <p className="va-dropdown-empty">
                      Categories will appear here soon.
                    </p>
                  )}

                </div>
              )}
            </div>

            {/* SPECIAL OFFERS */}

            <button
              type="button"
              className="va-offers-nav"
              onClick={handleOffersClick}
            >
              Special Offers
              <span className="va-offer-dot" />
            </button>

          </nav>

          {/* HEADER ACTIONS */}

          <div className="header-actions va-header-actions">

            {/* SEARCH */}

            <button
              type="button"
              onClick={() => {
                setSearchOpen(!searchOpen);
                setSearchMessage("");
              }}
              aria-label="Search"
            >
              {searchOpen ? (
                <X size={21} />
              ) : (
                <Search size={21} />
              )}
            </button>

            {/* CART */}

            <Link
              to="/cart"
              className="header-cart-link"
              aria-label="Shopping bag"
            >
              <ShoppingBag size={21} />

              {cartCount > 0 && (
                <span className="cart-count">
                  {cartCount}
                </span>
              )}
            </Link>

          </div>

        </div>

        {/* SEARCH PANEL */}

        {searchOpen && (
          <div className="header-search-panel va-search-panel">

            <form onSubmit={handleSearch}>
              <Search size={19} />

              <input
                type="search"
                placeholder="Search your favourite products..."
                value={searchText}
                onChange={(event) => {
                  setSearchText(event.target.value);
                  setSearchMessage("");
                }}
                autoFocus
              />

              <button type="submit">
                SEARCH
              </button>
            </form>

            {searchMessage && (
              <p className="search-message">
                {searchMessage}
              </p>
            )}

          </div>
        )}

      </header>

      {/* =====================================
          MOBILE DRAWER
          IMPORTANT: OUTSIDE HEADER
      ===================================== */}

      {menuOpen && (
        <div
          className="menu-overlay"
          onClick={() => setMenuOpen(false)}
        >

          <aside
            className="customer-drawer va-customer-drawer"
            onClick={(event) => event.stopPropagation()}
          >

            {/* DRAWER HEADER */}

            <div className="drawer-top">

              <div>
                <span>ALLORA</span>
                <h2>Explore</h2>
              </div>

              <button
                className="drawer-close"
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={21} />
              </button>

            </div>

            {/* WELCOME */}

            <div className="drawer-welcome">
              <span>WELCOME TO OUR WORLD</span>
              <p>Discover something beautiful.</p>
            </div>

            {/* NAVIGATION */}

            <div className="drawer-navigation">

              <p className="drawer-section-title">
                DISCOVER
              </p>

              <button
                className="drawer-item"
                type="button"
                onClick={() =>
                  scrollToSection(".header")
                }
              >
                <span className="drawer-item-left">
                  <span className="drawer-icon">⌂</span>
                  Home
                </span>

                <ArrowRight size={17} />
              </button>

              {/* FIREBASE CATEGORIES */}

              <p className="drawer-section-title va-drawer-subtitle">
                SHOP CATEGORIES
              </p>

              {categories.map((category) => (
                <button
                  className="drawer-item"
                  type="button"
                  key={category.id}
                  onClick={() =>
                    handleCategoryClick(category)
                  }
                >
                  <span className="drawer-item-left">

                    <span className="drawer-icon">
                      {category.icon || "✧"}
                    </span>

                    {getCategoryName(category)}

                  </span>

                  <ArrowRight size={17} />
                </button>
              ))}

              {categories.length === 0 && (
                <p className="va-dropdown-empty">
                  Categories will appear here soon.
                </p>
              )}

              {/* OFFERS */}

              <p className="drawer-section-title va-drawer-subtitle">
                EXCLUSIVE
              </p>

              <button
                className="drawer-item"
                type="button"
                onClick={handleOffersClick}
              >
                <span className="drawer-item-left">
                  <span className="drawer-icon">✧</span>
                  Special Offers
                </span>

                <ArrowRight size={17} />
              </button>

            </div>

            {/* SHOPPING BAG */}

            <div className="drawer-shopping">

              <div>
                <span>YOUR SHOPPING BAG</span>
                <p>Ready for something lovely?</p>
              </div>

              <Link
                to="/cart"
                className="drawer-bag-button"
                onClick={() => setMenuOpen(false)}
              >
                <ShoppingBag size={18} />
                My Bag ({cartCount})
              </Link>

            </div>

            {/* FOOTER */}

            <div className="drawer-bottom">
              BEAUTY · STYLE · LUXURY
            </div>

          </aside>

        </div>
      )}

    </>
  );
}
