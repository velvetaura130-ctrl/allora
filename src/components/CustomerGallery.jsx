
import React, { useEffect, useState } from "react";

import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";

import {
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import { db } from "../firebase";
import "../styles/CustomerGallery.css";

export default function CustomerGallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(null);

  // FIREBASE GALLERY
  useEffect(() => {
    const galleryQuery = query(
      collection(db, "gallery"),
      where("isPublished", "==", true)
    );

    const unsubscribe = onSnapshot(
      galleryQuery,
      (snapshot) => {
        const galleryData = snapshot.docs
          .map((item) => ({
            id: item.id,
            ...item.data(),
          }))
          .filter((item) => item.imageUrl || item.image);

        setImages(galleryData);
        setLoading(false);
      },
      (error) => {
        console.error("Gallery loading error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // SELECTED IMAGE
  const selectedImage =
    activeIndex !== null ? images[activeIndex] : null;

  // CLOSE PREVIEW
  const closePreview = () => {
    setActiveIndex(null);
  };

  // NEXT IMAGE
  const nextImage = (event) => {
    event?.stopPropagation();

    setActiveIndex((current) => {
      if (current === null || images.length === 0) return null;
      return (current + 1) % images.length;
    });
  };

  // PREVIOUS IMAGE
  const previousImage = (event) => {
    event?.stopPropagation();

    setActiveIndex((current) => {
      if (current === null || images.length === 0) return null;

      return (
        (current - 1 + images.length) % images.length
      );
    });
  };

  // KEYBOARD CONTROLS + BODY SCROLL LOCK
  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closePreview();
      }

      if (event.key === "ArrowRight") {
        nextImage();
      }

      if (event.key === "ArrowLeft") {
        previousImage();
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, images.length]);

  // LOADING
  if (loading) {
    return (
      <section className="va-editorial-gallery">
        <div className="va-gallery-inner">
          <div className="va-gallery-loading">
            <Sparkles size={22} />
            <p>Preparing your beauty moments...</p>
          </div>
        </div>
      </section>
    );
  }

  // EMPTY GALLERY
  if (images.length === 0) {
    return null;
  }

  return (
    <section className="va-editorial-gallery" id="gallery">

      <div className="va-gallery-inner">

        {/* EDITORIAL HEADER */}

        <div className="va-editorial-heading">

    <div className="va-brand-line">
  <span />
  A L L O R A
  <span />
</div>

          <h2>
            Our Beauty <em>Gallery</em>
          </h2>

          <h3>
            Real moments. Radiant you.
          </h3>

          <p>
            Discover the world of beauty, elegance and
            timeless moments with ALLORA.
          </p>

          <div className="va-gallery-decoration">
            ✧
          </div>

        </div>

        {/* LUXURY EDITORIAL IMAGE GRID */}

        <div className="va-editorial-grid">

          {images.map((image, index) => (

            <button
              type="button"
              key={image.id}
              className={`va-editorial-card va-editorial-card-${index % 8}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`View gallery image ${index + 1}`}
            >

              <img
                src={image.imageUrl || image.image}
                alt={
                  image.title ||
                  "ALLORA beauty collection"
                }
                loading="lazy"
              />

              <div className="va-editorial-overlay">

                <span className="va-editorial-open">
                  EXPLORE MOMENT
                  <ArrowUpRight size={17} />
                </span>

              </div>

              {image.title && (
                <span className="va-editorial-title">
                  {image.title}
                </span>
              )}

            </button>

          ))}

        </div>

        {/* BRAND SIGNATURE */}

        <div className="va-gallery-signature">

          <span />

          <div>
            <Sparkles size={15} />
            ALLORA · BEAUTY LIVES HERE
          </div>

          <span />

        </div>

      </div>

      {/* FULLSCREEN IMAGE PREVIEW */}

      {selectedImage && (

        <div
          className="va-editorial-lightbox"
          onClick={closePreview}
        >

          <button
            type="button"
            className="va-editorial-close"
            onClick={closePreview}
            aria-label="Close image preview"
          >
            <X size={25} />
          </button>

          {images.length > 1 && (
            <>

              <button
                type="button"
                className="va-editorial-nav va-editorial-left"
                onClick={previousImage}
                aria-label="Previous image"
              >
                <ChevronLeft size={28} />
              </button>

              <button
                type="button"
                className="va-editorial-nav va-editorial-right"
                onClick={nextImage}
                aria-label="Next image"
              >
                <ChevronRight size={28} />
              </button>

            </>
          )}

          <div
            className="va-editorial-preview"
            onClick={(event) => event.stopPropagation()}
          >

            <img
              src={selectedImage.imageUrl || selectedImage.image}
              alt={
                selectedImage.title ||
                "ALLORA gallery preview"
              }
            />

            {selectedImage.title && (
              <p>{selectedImage.title}</p>
            )}

            <span>
              {String(activeIndex + 1).padStart(2, "0")}
              {" / "}
              {String(images.length).padStart(2, "0")}
            </span>

          </div>

        </div>

      )}

    </section>
  );
}
