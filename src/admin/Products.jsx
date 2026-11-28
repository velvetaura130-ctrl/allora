
import React, { useEffect, useState } from "react";

import {
  collection,
  addDoc,
  getDocs,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { getAuth } from "firebase/auth";

import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
} from "lucide-react";

import { db } from "../firebase";
import "./Products.css";

// Backend API
const API_URL = "http://10.158.152.222:5000";

const tags = [
  "None",
  "NEW",
  "SALE",
  "POPULAR",
  "TRENDING",
];

const emptyProduct = {
  name: "",
  description: "",
  category: "",
  subcategory: "",
  price: "",
  discountPrice: "",
  stock: "1",
  image: "",
  imagePublicId: "",
  tag: "None",
  status: "Active",
};

export default function Products() {
  const [products, setProducts] = useState([]);

  // Complete category objects from Firestore
  const [categories, setCategories] = useState([]);

  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [form, setForm] = useState(emptyProduct);

  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [uploadingImage, setUploadingImage] = useState(false);

  const [imagePreview, setImagePreview] = useState("");

  // =====================================
  // LOAD CATEGORIES + SUBCATEGORIES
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
          .filter((item) => item.isActive === true)
          .sort(
            (a, b) =>
              (Number(a.sortOrder) || 0) -
              (Number(b.sortOrder) || 0)
          )
          .map((item) => {
            const subcategories = Array.isArray(
              item.subcategories
            )
              ? item.subcategories
                  .map((subcategory, index) => {
                    if (typeof subcategory === "string") {
                      return {
                        name: subcategory,
                        isActive: true,
                        sortOrder: index,
                      };
                    }

                    return subcategory;
                  })
                  .filter(
                    (subcategory) =>
                      subcategory &&
                      subcategory.name &&
                      subcategory.isActive !== false
                  )
                  .sort(
                    (a, b) =>
                      (Number(a.sortOrder) || 0) -
                      (Number(b.sortOrder) || 0)
                  )
              : [];

            return {
              ...item,
              subcategories,
            };
          });

        setCategories(categoryList);

        // Set initial category and subcategory
        setForm((previous) => {
          const selectedCategory = categoryList.find(
            (item) => item.name === previous.category
          );

          const category =
            selectedCategory || categoryList[0];

          if (!category) {
            return {
              ...previous,
              category: "",
              subcategory: "",
            };
          }

          const subcategories = category.subcategories || [];

          const existingSubcategory = subcategories.find(
            (item) => item.name === previous.subcategory
          );

          return {
            ...previous,
            category: category.name,
            subcategory: existingSubcategory
              ? existingSubcategory.name
              : subcategories[0]?.name || "",
          };
        });

        setCategoriesLoading(false);
      },

      (error) => {
        console.error("Category loading error:", error);

        setCategoriesLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // =====================================
  // SELECTED CATEGORY
  // =====================================

  const selectedCategory = categories.find(
    (category) => category.name === form.category
  );

  const availableSubcategories =
    selectedCategory?.subcategories || [];

  // =====================================
  // LOAD PRODUCTS
  // =====================================

  const loadProducts = async () => {
    try {
      const snapshot = await getDocs(
        collection(db, "products")
      );

      setProducts(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }))
      );
    } catch (error) {
      console.error("Load products:", error);

      alert("Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // =====================================
  // HANDLE FORM INPUTS
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    // When category changes, reset subcategory
    if (name === "category") {
      const newCategory = categories.find(
        (item) => item.name === value
      );

      setForm((previous) => ({
        ...previous,
        category: value,
        subcategory:
          newCategory?.subcategories?.[0]?.name || "",
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "image") {
      setImagePreview(value);

      setForm((previous) => ({
        ...previous,
        image: value,
        imagePublicId: "",
      }));
    }
  };

  // =====================================
  // IMAGE UPLOAD
  // PHONE + COMPUTER
  // =====================================

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");

      e.target.value = "";

      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be below 5 MB.");

      e.target.value = "";

      return;
    }

    const currentUser = getAuth().currentUser;

    if (!currentUser) {
      alert("Please login as admin first.");

      e.target.value = "";

      return;
    }

    setUploadingImage(true);

    const localPreview = URL.createObjectURL(file);

    setImagePreview(localPreview);

    try {
      const token = await currentUser.getIdToken();

      const uploadData = new FormData();

      uploadData.append("image", file);

      const response = await fetch(
        `${API_URL}/api/upload`,
        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${token}`,
          },

          body: uploadData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ||
          result.message ||
          "Image upload failed."
        );
      }

      if (!result.imageUrl) {
        throw new Error(
          "Cloudinary image URL is missing."
        );
      }

      setForm((previous) => ({
        ...previous,
        image: result.imageUrl,
        imagePublicId: result.publicId || "",
      }));

      setImagePreview(result.imageUrl);

      URL.revokeObjectURL(localPreview);

    } catch (error) {
      console.error(
        "Product image upload error:",
        error
      );

      setImagePreview(form.image || "");

      alert(
        error.message ||
        "Unable to upload image. Please try again."
      );

      URL.revokeObjectURL(localPreview);

    } finally {
      setUploadingImage(false);

      e.target.value = "";
    }
  };

  // =====================================
  // ADD / UPDATE PRODUCT
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter product name.");
      return;
    }

    if (!form.category) {
      alert("Please select a category.");
      return;
    }

    if (!form.subcategory) {
      alert("Please select a subcategory.");
      return;
    }

    if (!form.image) {
      alert("Please upload a product image.");
      return;
    }

    const price = Number(form.price);

    const discountPrice =
      form.discountPrice === ""
        ? 0
        : Number(form.discountPrice);

    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price <= 0) {
      alert("Enter a valid product price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      alert(
        "Stock must be a whole number and cannot be negative."
      );

      return;
    }

    if (
      discountPrice !== 0 &&
      (
        !Number.isFinite(discountPrice) ||
        discountPrice <= 0 ||
        discountPrice >= price
      )
    ) {
      alert(
        "Discount price must be lower than regular price."
      );

      return;
    }

    if (uploadingImage) {
      alert("Please wait for image upload to finish.");
      return;
    }

    setSaving(true);

    try {
      const productData = {
        name: form.name.trim(),

        description: form.description.trim(),

        // CATEGORY
        category: form.category,

        // SUBCATEGORY
        subcategory: form.subcategory,

        price,

        discountPrice,

        stock,

        image: form.image,

        imagePublicId: form.imagePublicId,

        tag: form.tag,

        status: form.status,

        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(
          doc(db, "products", editingId),
          productData
        );

        alert("Product updated successfully!");

      } else {
        await addDoc(
          collection(db, "products"),
          {
            ...productData,

            createdAt: serverTimestamp(),
          }
        );

        alert("Product added successfully!");
      }

      const firstCategory = categories[0];

      setForm({
        ...emptyProduct,

        category: firstCategory?.name || "",

        subcategory:
          firstCategory?.subcategories?.[0]?.name || "",
      });

      setEditingId(null);

      setShowForm(false);

      setImagePreview("");

      await loadProducts();

    } catch (error) {
      console.error("Save product:", error);

      alert(
        "Product could not be saved. Check Firebase Rules."
      );

    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // EDIT PRODUCT
  // =====================================

  const handleEdit = (product) => {
    const updatedForm = {
      name: product.name || "",

      description: product.description || "",

      category: product.category || categories[0]?.name || "",

      subcategory: product.subcategory || "",

      price: String(product.price ?? ""),

      discountPrice: product.discountPrice
        ? String(product.discountPrice)
        : "",

      stock: String(product.stock ?? 0),

      image: product.image || "",

      imagePublicId: product.imagePublicId || "",

      tag: product.tag || "None",

      status: product.status || "Active",
    };

    setForm(updatedForm);

    setImagePreview(updatedForm.image);

    setEditingId(product.id);

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================
  // DELETE PRODUCT
  // =====================================

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Delete "${product.name}" from products?`
    );

    if (!confirmed) return;

    try {
      await deleteDoc(
        doc(db, "products", product.id)
      );

      await loadProducts();

      alert("Product deleted successfully!");

    } catch (error) {
      console.error("Delete product:", error);

      alert("Unable to delete product.");
    }
  };

  // =====================================
  // CLOSE FORM
  // =====================================

  const closeForm = () => {
    const firstCategory = categories[0];

    setShowForm(false);

    setForm({
      ...emptyProduct,

      category: firstCategory?.name || "",

      subcategory:
        firstCategory?.subcategories?.[0]?.name || "",
    });

    setEditingId(null);

    setImagePreview("");
  };

  // =====================================
  // FILTER PRODUCTS
  // =====================================

  const filteredProducts = products.filter((product) =>
    `${product.name || ""} ${
      product.category || ""
    } ${
      product.subcategory || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // =====================================
  // UI
  // =====================================

  return (
    <div className="products-admin">

      {/* PAGE HEADING */}

      <div className="products-admin-heading">

        <div>
          <span>ALLORA / INVENTORY</span>

          <h1>Products</h1>

          <p>
            Manage your complete product collection.
          </p>
        </div>

        <button
          className="add-product-btn"
          type="button"
          onClick={() => {
            if (showForm) {
              closeForm();
            } else {
              const firstCategory = categories[0];

              setForm({
                ...emptyProduct,

                category: firstCategory?.name || "",

                subcategory:
                  firstCategory?.subcategories?.[0]?.name || "",
              });

              setImagePreview("");

              setEditingId(null);

              setShowForm(true);
            }
          }}
        >
          <Plus size={18} />

          Add New Product
        </button>

      </div>

      {/* ADD / EDIT FORM */}

      {showForm && (

        <form
          className="product-form-card"
          onSubmit={handleSubmit}
        >

          <div className="product-form-heading">

            <div>
              <span>PRODUCT INFORMATION</span>

              <h2>
                {editingId
                  ? "Edit Product"
                  : "Add New Product"}
              </h2>
            </div>

            <button
              type="button"
              className="close-product-form"
              onClick={closeForm}
            >
              <X size={20} />
            </button>

          </div>

          <div className="product-form-grid">

            {/* PRODUCT NAME */}

            <div className="product-field">

              <label>Product Name *</label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter product name"
                required
              />

            </div>

            {/* CATEGORY */}

            <div className="product-field">

              <label>Category *</label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                disabled={
                  categoriesLoading ||
                  categories.length === 0
                }
              >

                <option value="">
                  {categoriesLoading
                    ? "Loading categories..."
                    : "Select Category"}
                </option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.name}
                  >
                    {category.name}
                  </option>
                ))}

              </select>

            </div>

            {/* SUBCATEGORY */}

            <div className="product-field">

              <label>Subcategory *</label>

              <select
                name="subcategory"
                value={form.subcategory}
                onChange={handleChange}
                required
                disabled={
                  categoriesLoading ||
                  availableSubcategories.length === 0
                }
              >

                <option value="">
                  {categoriesLoading
                    ? "Loading subcategories..."
                    : availableSubcategories.length === 0
                    ? "No subcategories available"
                    : "Select Subcategory"}
                </option>

                {availableSubcategories.map(
                  (subcategory, index) => (
                    <option
                      key={`${subcategory.name}-${index}`}
                      value={subcategory.name}
                    >
                      {subcategory.name}
                    </option>
                  )
                )}

              </select>

              {!categoriesLoading &&
                categories.length === 0 && (
                  <small>
                    First add an active category in Admin Categories.
                  </small>
                )}

              {!categoriesLoading &&
                form.category &&
                availableSubcategories.length === 0 && (
                  <small>
                    Add active subcategories to this category in Admin Categories.
                  </small>
                )}

            </div>

            {/* DESCRIPTION */}

            <div className="product-field full-field">

              <label>Description *</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Write product description"
                required
              />

            </div>

            {/* REGULAR PRICE */}

            <div className="product-field">

              <label>Regular Price (LKR) *</label>

              <input
                type="number"
                name="price"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
              />

            </div>

            {/* DISCOUNT PRICE */}

            <div className="product-field">

              <label>Discount Price (LKR)</label>

              <input
                type="number"
                name="discountPrice"
                min="0.01"
                step="0.01"
                value={form.discountPrice}
                onChange={handleChange}
                placeholder="Optional"
              />

            </div>

            {/* STOCK */}

            <div className="product-field">

              <label>Stock Quantity *</label>

              <input
                type="number"
                name="stock"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                required
              />

            </div>

            {/* TAG */}

            <div className="product-field">

              <label>Product Tag</label>

              <select
                name="tag"
                value={form.tag}
                onChange={handleChange}
              >

                {tags.map((tag) => (
                  <option
                    key={tag}
                    value={tag}
                  >
                    {tag === "None" ? "No Tag" : tag}
                  </option>
                ))}

              </select>

            </div>

            {/* STATUS */}

            <div className="product-field">

              <label>Product Status</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>

                <option value="Inactive">Inactive</option>
              </select>

            </div>

            {/* PRODUCT IMAGE */}

            <div className="product-field full-field">

              <label>Product Image *</label>

              <div className="product-image-upload">

                <label className="image-upload-label">

                  <Upload size={22} />

                  <span>
                    {uploadingImage
                      ? "Uploading..."
                      : "Choose Image from Phone / Computer"}
                  </span>

                  <small>
                    Camera / Gallery · JPG, PNG, WEBP · Maximum 5 MB
                  </small>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                  />

                </label>

              </div>

              {/* IMAGE PREVIEW */}

              {imagePreview ? (

                <div className="product-image-preview">

                  <img
                    src={imagePreview}
                    alt="Product preview"
                  />

                </div>

              ) : (

                <div className="product-image-placeholder">

                  <ImageIcon size={30} />

                  <span>
                    Product image preview
                  </span>

                </div>

              )}

              {/* IMAGE URL */}

              <label>Image URL</label>

              <input
                type="url"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="Uploaded image URL"
                required
              />

            </div>

          </div>

          {/* SAVE BUTTON */}

          <button
            className="save-product-btn"
            type="submit"
            disabled={
              saving ||
              uploadingImage ||
              categoriesLoading ||
              categories.length === 0 ||
              availableSubcategories.length === 0
            }
          >

            {uploadingImage
              ? "UPLOADING IMAGE..."
              : saving
              ? "SAVING..."
              : editingId
              ? "UPDATE PRODUCT"
              : "SAVE PRODUCT"}

          </button>

        </form>

      )}

      {/* PRODUCTS TABLE */}

      <div className="products-table-card">

        <div className="products-table-heading">

          <div>
            <span>YOUR INVENTORY</span>

            <h2>
              All Products ({products.length})
            </h2>
          </div>

          {/* SEARCH */}

          <div className="product-search">

            <Search size={17} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
            />

          </div>

        </div>

        {/* LOADING */}

        {loading ? (

          <p className="products-loading">
            Loading products...
          </p>

        ) : filteredProducts.length === 0 ? (

          <div className="products-empty">

            <Package size={35} />

            <h3>No Products Found</h3>

          </div>

        ) : (

          <div className="products-table-wrapper">

            <table className="products-table">

              <thead>

                <tr>
                  <th>PRODUCT</th>
                  <th>CATEGORY</th>
                  <th>SUBCATEGORY</th>
                  <th>PRICE</th>
                  <th>TAG</th>
                  <th>STOCK</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>

              </thead>

              <tbody>

                {filteredProducts.map((product) => (

                  <tr key={product.id}>

                    <td>

                      <div className="product-table-info">

                        <img
                          src={product.image}
                          alt={product.name}
                        />

                        <strong>
                          {product.name}
                        </strong>

                      </div>

                    </td>

                    <td>
                      {product.category || "—"}
                    </td>

                    <td>
                      {product.subcategory || "—"}
                    </td>

                    <td>
                      LKR{" "}
                      {Number(product.price || 0)
                        .toLocaleString("en-LK")}
                    </td>

                    <td>
                      {product.tag || "None"}
                    </td>

                    <td>
                      {Number(product.stock) === 0
                        ? "OUT OF STOCK"
                        : product.stock}
                    </td>

                    <td>

                      <span
                        className={`product-status ${
                          product.status === "Active"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {product.status}
                      </span>

                    </td>

                    <td>

                      <div className="product-action-buttons">

                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          aria-label="Edit product"
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          aria-label="Delete product"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}
