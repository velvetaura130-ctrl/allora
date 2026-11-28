
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  collection,
  onSnapshot,
} from "firebase/firestore";

import { db } from "../firebase";
import "../styles/Categories.css";

export default function Categories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [active, setActive] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // LOAD ACTIVE CATEGORIES
  // =====================================

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const categoryList = snapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter((category) => category.isActive === true)
          .sort(
            (a, b) =>
              (Number(a.sortOrder) || 0) -
              (Number(b.sortOrder) || 0)
          )
          .map((category) => ({
            ...category,
            subcategories: Array.isArray(category.subcategories)
              ? category.subcategories
                  .map((item, index) =>
                    typeof item === "string"
                      ? {
                          name: item,
                          isActive: true,
                          sortOrder: index,
                        }
                      : item
                  )
                  .filter(
                    (item) =>
                      item &&
                      item.name &&
                      item.isActive !== false
                  )
                  .sort(
                    (a, b) =>
                      (Number(a.sortOrder) || 0) -
                      (Number(b.sortOrder) || 0)
                  )
              : [],
          }));

        setCategories(categoryList);

        setActive((current) => {
          const exists = categoryList.some(
            (category) => category.id === current
          );

          return exists
            ? current
            : categoryList[0]?.id || "";
        });

        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Category loading error:", err);
        setError("Unable to load collections. Please try again.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // =====================================
  // SELECTED CATEGORY
  // =====================================

  const selected = categories.find(
    (category) => category.id === active
  );

  // =====================================
  // SELECT SUBCATEGORY
  // GO TO PRODUCT SECTION
  // =====================================

  const handleSubcategoryClick = (name) => {
    if (!selected) return;

    const params = new URLSearchParams();

    params.set("category", selected.name);
    params.set("subcategory", name);

    navigate(`/?${params.toString()}#products`);
  };

  // =====================================
  // UI
  // =====================================

  return (
    <section className="luxury-categories">

      {/* MAIN HEADING */}

      <div className="luxury-heading">
        <span>THE WORLD OF ALLORA</span>

        <h2>Explore Our Collections</h2>

        <p>
          Find something beautiful for every moment.
        </p>
      </div>

      {/* LOADING */}

      {loading && (
        <div className="category-message">
          Loading our collections...
        </div>
      )}

      {/* ERROR */}

      {!loading && error && (
        <div className="category-message">
          {error}
        </div>
      )}

      {/* EMPTY */}

      {!loading && !error && categories.length === 0 && (
        <div className="category-message">
          Our collections are coming soon.
        </div>
      )}

      {!loading && !error && categories.length > 0 && (
        <>

          {/* CATEGORY LIST */}

          <div className="round-category-list">

            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`round-category ${
                  active === category.id ? "active" : ""
                }`}
                onClick={() => setActive(category.id)}
              >

                <div className="round-image">

                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                    />
                  ) : (
                    <span>{category.icon || "✨"}</span>
                  )}

                </div>

                <h3>{category.name}</h3>

                <span>
                  {category.icon || "✨"} Explore
                </span>

              </button>
            ))}

          </div>

          {/* SELECTED CATEGORY */}

          {selected && (
            <div className="subcategory-area">

              <div className="subcategory-heading">

                <span>DISCOVER MORE</span>

                <h2>
                  {selected.name} Collection
                </h2>

              </div>

              {/* SUBCATEGORY LIST */}

              {selected.subcategories.length > 0 ? (

                <div className="subcategory-grid">

                  {selected.subcategories.map((item, index) => (

                    <button
                      type="button"
                      className="subcategory-card"
                      key={`${selected.id}-${item.name}`}
                      onClick={() =>
                        handleSubcategoryClick(item.name)
                      }
                    >

                      <span className="sub-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="sub-name">
                        {item.name}
                      </span>

                      <span className="sub-arrow">
                        ↗
                      </span>

                    </button>

                  ))}

                </div>

              ) : (

                <div className="category-message">
                  Subcategories will be added soon.
                </div>

              )}

            </div>
          )}

        </>
      )}

    </section>
  );
}
