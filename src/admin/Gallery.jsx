
import React, { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
  updateDoc,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

import {
  ImagePlus,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Images,
  LoaderCircle,
  Search,
  X,
  Sparkles,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { db, auth } from "../firebase";
import "../styles/Gallery.css";
const API_URL = "http://10.158.152.222:5000";

const categories = [
  "All",
  "Beauty",
  "Products",
  "Lifestyle",
  "Promotions",
];

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [category, setCategory] = useState("Beauty");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [galleryLoading, setGalleryLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, setUser);

    const q = query(
      collection(db, "gallery"),
      orderBy("createdAt", "desc")
    );

    const unsubscribeGallery = onSnapshot(
      q,
      (snapshot) => {
        setImages(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );
        setGalleryLoading(false);
      },
      (err) => {
        console.error("Gallery Firestore error:", err);
        setError("Unable to load gallery. Check your Firestore permissions.");
        setGalleryLoading(false);
      }
    );

    return () => {
      unsubscribeAuth();
      unsubscribeGallery();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    setError("");
    setSuccess("");

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5 MB.");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const removeSelectedImage = () => {
    setFile(null);
    setPreview("");
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!file) {
      setError("Please select an image first.");
      return;
    }

    if (!user) {
      setError("Admin login required.");
      return;
    }

    setLoading(true);

    try {
      const token = await user.getIdToken();

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.imageUrl) {
        throw new Error(
          result.message || "Cloudinary upload failed."
        );
      }

      await addDoc(collection(db, "gallery"), {
        imageUrl: result.imageUrl,
        publicId: result.publicId || "",
        category,
        isPublished: true,
        createdAt: serverTimestamp(),
      });

      setFile(null);
      setPreview("");
      setSuccess("Image uploaded successfully!");

    } catch (err) {
      console.error("Gallery upload error:", err);
      setError(err.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  const togglePublish = async (image) => {
    setError("");
    setSuccess("");

    try {
      await updateDoc(doc(db, "gallery", image.id), {
        isPublished: !image.isPublished,
      });

      setSuccess(
        image.isPublished
          ? "Image hidden successfully."
          : "Image published successfully."
      );
    } catch (err) {
      console.error(err);
      setError("Could not update image status.");
    }
  };

  const handleDelete = async (image) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this gallery record?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "gallery", image.id));
      setSuccess("Gallery record deleted.");
    } catch (err) {
      console.error(err);
      setError("Unable to delete gallery record.");
    }
  };

  const filteredImages = images.filter((image) => {
    const matchesCategory =
      filter === "All" || image.category === filter;

    const matchesSearch =
      (image.category || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const publishedCount = images.filter(
    (image) => image.isPublished
  ).length;

  const hiddenCount = images.length - publishedCount;

  return (
    <main className="gallery-admin">

      {/* HEADER */}
      <header className="gallery-header">
        <div>
          <span className="gallery-eyebrow">
            ALLORA / ADMIN
          </span>

          <h1>Gallery Management</h1>

          <p>
            Curate and manage your brand's visual experience.
          </p>
        </div>

        <div className="gallery-header-icon">
          <Sparkles size={20} />
          <span>Brand Gallery</span>
        </div>
      </header>

      {/* STATISTICS */}
      <section className="gallery-stats">

        <div className="gallery-stat-card">
          <div className="gallery-stat-icon">
            <Images size={21} />
          </div>
          <div>
            <span>Total Images</span>
            <strong>{images.length}</strong>
          </div>
        </div>

        <div className="gallery-stat-card">
          <div className="gallery-stat-icon published-icon">
            <Eye size={21} />
          </div>
          <div>
            <span>Published</span>
            <strong>{publishedCount}</strong>
          </div>
        </div>

        <div className="gallery-stat-card">
          <div className="gallery-stat-icon hidden-icon">
            <EyeOff size={21} />
          </div>
          <div>
            <span>Hidden</span>
            <strong>{hiddenCount}</strong>
          </div>
        </div>

      </section>

      {/* NOTIFICATIONS */}
      {error && (
        <div className="gallery-notice error-notice">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="gallery-notice success-notice">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* UPLOAD SECTION */}
      <section className="gallery-upload-card">

        <div className="gallery-section-title">
          <div className="gallery-icon">
            <ImagePlus size={23} />
          </div>

          <div>
            <h2>Upload New Image</h2>
            <p>
              Add beautiful visuals to your brand gallery.
            </p>
          </div>
        </div>

        <form onSubmit={handleUpload}>

          <label className="gallery-dropzone">

            {preview ? (
              <div className="gallery-preview-container">
                <img src={preview} alt="Selected preview" />

                <span className="gallery-preview-label">
                  Preview
                </span>
              </div>
            ) : (
              <>
                <div className="gallery-upload-symbol">
                  <Upload size={30} />
                </div>

                <strong>Choose an image</strong>

                <span>
                  PNG, JPG or WEBP · Maximum 5 MB
                </span>
              </>
            )}

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              hidden
            />

          </label>

          {file && (
            <div className="gallery-selected-file">
              <ImageIcon size={17} />

              <span>{file.name}</span>

              <button
                type="button"
                onClick={removeSelectedImage}
              >
                <X size={17} />
              </button>
            </div>
          )}

          <div className="gallery-form-bottom">

            <div className="gallery-category-field">
              <label>Image Category</label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Beauty">Beauty</option>
                <option value="Products">Products</option>
                <option value="Lifestyle">Lifestyle</option>
                <option value="Promotions">Promotions</option>
              </select>
            </div>

            <button
              type="submit"
              className="gallery-upload-btn"
              disabled={loading || !file}
            >
              {loading ? (
                <>
                  <LoaderCircle
                    className="gallery-spinner"
                    size={18}
                  />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload Image
                </>
              )}
            </button>

          </div>
        </form>
      </section>

      {/* GALLERY LIBRARY */}
      <section className="gallery-library">

        <div className="gallery-library-heading">
          <div>
            <span className="gallery-eyebrow">
              YOUR COLLECTION
            </span>

            <h2>Gallery Library</h2>

            <p>
              Manage uploaded images and their visibility.
            </p>
          </div>

          <span className="gallery-count">
            {filteredImages.length} Images
          </span>
        </div>

        {/* FILTERS */}
        <div className="gallery-toolbar">

          <div className="gallery-filters">
            {categories.map((item) => (
              <button
                key={item}
                className={
                  filter === item ? "active" : ""
                }
                onClick={() => setFilter(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>

          <div className="gallery-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

        </div>

        {/* LOADING */}
        {galleryLoading ? (
          <div className="gallery-empty">
            <LoaderCircle
              className="gallery-spinner"
              size={35}
            />
            <h3>Loading Gallery...</h3>
          </div>

        ) : filteredImages.length === 0 ? (

          <div className="gallery-empty">
            <Images size={45} />

            <h3>
              {images.length === 0
                ? "Your gallery is empty"
                : "No matching images"}
            </h3>

            <p>
              {images.length === 0
                ? "Upload your first image to get started."
                : "Try another category or search."}
            </p>
          </div>

        ) : (

          <div className="gallery-grid">

            {filteredImages.map((image) => (

              <article
                className="gallery-image-card"
                key={image.id}
              >

                <div className="gallery-image-wrapper">

                  <img
                    src={image.imageUrl}
                    alt={image.category || "Gallery image"}
                    loading="lazy"
                  />

                  <span
                    className={
                      image.isPublished
                        ? "gallery-status published"
                        : "gallery-status hidden"
                    }
                  >
                    {image.isPublished
                      ? "Published"
                      : "Hidden"}
                  </span>

                </div>

                <div className="gallery-image-info">

                  <div>
                    <h3>{image.category}</h3>
                    <p>ALLORA COLLECTION</p>
                  </div>

                  <div className="gallery-actions">

                    <button
                      type="button"
                      title={
                        image.isPublished
                          ? "Unpublish"
                          : "Publish"
                      }
                      onClick={() => togglePublish(image)}
                    >
                      {image.isPublished ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>

                    <button
                      type="button"
                      className="gallery-delete"
                      title="Delete record"
                      onClick={() => handleDelete(image)}
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}
