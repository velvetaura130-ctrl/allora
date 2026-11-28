
import React, { useEffect, useMemo, useState } from "react";

import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Tags,
  ImagePlus,
  Eye,
  EyeOff,
  LoaderCircle,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Check,
  Upload,
} from "lucide-react";

import { db, auth } from "../firebase";
import "../styles/CategoriesManagement.css";

const API_URL = "http://10.158.152.222:5000";
const createSubcategory = (name = "", sortOrder = 0) => ({
  name,
  sortOrder,
  isActive: true,
});

const emptyForm = {
  name: "",
  icon: "",
  image: "",
  subcategories: [],
  isActive: true,
  sortOrder: 0,
};

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [imagePreview, setImagePreview] = useState("");
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [imageError, setImageError] = useState("");

  // FIRESTORE LISTENER
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const items = snapshot.docs.map((item) => {
          const data = item.data();

          const subcategories = (data.subcategories || []).map(
            (sub, index) =>
              typeof sub === "string"
                ? createSubcategory(sub, index + 1)
                : {
                    name: sub.name || "",
                    sortOrder: Number(sub.sortOrder) || index + 1,
                    isActive: sub.isActive !== false,
                  }
          );

          return {
            id: item.id,
            ...data,
            subcategories,
          };
        });

        setCategories(items);
        setLoading(false);
      },
      (error) => {
        console.error("Categories error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // SORT CATEGORIES
  const sortedCategories = useMemo(() => {
    return [...categories].sort(
      (a, b) =>
        (Number(a.sortOrder) || 0) -
        (Number(b.sortOrder) || 0)
    );
  }, [categories]);

  // SEARCH
  const filteredCategories = sortedCategories.filter((category) =>
    category.name?.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = categories.filter(
    (item) => item.isActive !== false
  ).length;

  const totalSubcategories = categories.reduce(
    (total, item) => total + (item.subcategories?.length || 0),
    0
  );

  // RESET IMAGE STATES
  const resetImageStates = (image = "") => {
    setImagePreview(image);
    setSelectedImageFile(null);
    setImageError("");
    setUploadingImage(false);
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingId(null);

    setForm({
      ...emptyForm,
      subcategories: [],
      sortOrder: categories.length + 1,
    });

    resetImageStates("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (category) => {
    setEditingId(category.id);

    setForm({
      name: category.name || "",
      icon: category.icon || "",
      image: category.image || "",
      subcategories: (category.subcategories || [])
        .map((sub, index) => ({
          name: sub.name || "",
          sortOrder: Number(sub.sortOrder) || index + 1,
          isActive: sub.isActive !== false,
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder),
      isActive: category.isActive !== false,
      sortOrder: Number(category.sortOrder) || 0,
    });

    resetImageStates(category.image || "");
    setShowForm(true);
  };

  // FORM INPUT
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // CLOUDINARY IMAGE UPLOAD
  const uploadCategoryImage = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image size must be less than 5 MB.");
      return;
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      setImageError("Please login to your admin account first.");
      return;
    }

    setUploadingImage(true);
    setImageError("");
    setSelectedImageFile(file);

    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(reader.result);
    };

    reader.readAsDataURL(file);

    try {
      const token = await currentUser.getIdToken();
console.log("UPLOAD API URL:", API_URL);
console.log("UPLOAD ENDPOINT:", `${API_URL}/api/upload`);


      const formData = new FormData();
      formData.append("image", file);
      console.log("PHONE UPLOAD API:", API_URL);
console.log("PHONE UPLOAD FILE:", file.name);
 
      const response = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
          result.error ||
          "Image upload failed."
        );
      }

      if (!result.imageUrl) {
        throw new Error("Cloudinary did not return an image URL.");
      }

      setForm((previous) => ({
        ...previous,
        image: result.imageUrl,
      }));

      setImagePreview(result.imageUrl);
      setSelectedImageFile(null);
      setImageError("");

      
      console.error("Category image upload error:", error);

      setImageError(
        error.message || "Unable to upload image. Please try again."
      );
    } finally {
      setUploadingImage(false);
    }
  };

  // IMAGE INPUT
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      uploadCategoryImage(file);
    }

    e.target.value = "";
  };

  // ADD SUBCATEGORY
  const addSubcategory = () => {
    setForm((previous) => ({
      ...previous,
      subcategories: [
        ...previous.subcategories,
        createSubcategory("", previous.subcategories.length + 1),
      ],
    }));
  };

  // EDIT SUBCATEGORY
  const updateSubcategory = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      subcategories: previous.subcategories.map((sub, i) =>
        i === index ? { ...sub, [field]: value } : sub
      ),
    }));
  };

  // DELETE SUBCATEGORY
  const removeSubcategory = (index) => {
    setForm((previous) => ({
      ...previous,
      subcategories: previous.subcategories
        .filter((_, i) => i !== index)
        .map((sub, i) => ({
          ...sub,
          sortOrder: i + 1,
        })),
    }));
  };

  // MOVE SUBCATEGORY
  const moveSubcategory = (index, direction) => {
    const newIndex = index + direction;

    if (
      newIndex < 0 ||
      newIndex >= form.subcategories.length
    ) {
      return;
    }

    setForm((previous) => {
      const updated = [...previous.subcategories];

      [updated[index], updated[newIndex]] = [
        updated[newIndex],
        updated[index],
      ];

      return {
        ...previous,
        subcategories: updated.map((sub, i) => ({
          ...sub,
          sortOrder: i + 1,
        })),
      };
    });
  };

  // VALIDATE AND SAVE
  const handleSubmit = async (e) => {
    e.preventDefault();

    const categoryName = form.name.trim();

    if (!categoryName) {
      alert("Please enter a category name.");
      return;
    }

    if (uploadingImage) {
      alert("Please wait until the image upload finishes.");
      return;
    }

    if (selectedImageFile) {
      alert("Please upload the selected image before saving.");
      return;
    }

    const duplicateCategory = categories.some(
      (category) =>
        category.id !== editingId &&
        category.name?.trim().toLowerCase() ===
          categoryName.toLowerCase()
    );

    if (duplicateCategory) {
      alert("This category already exists.");
      return;
    }

    const cleanedSubcategories = form.subcategories
      .map((sub, index) => ({
        name: sub.name.trim(),
        sortOrder: index + 1,
        isActive: sub.isActive !== false,
      }))
      .filter((sub) => sub.name);

    const subcategoryNames = cleanedSubcategories.map((sub) =>
      sub.name.toLowerCase()
    );

    if (
      new Set(subcategoryNames).size !== subcategoryNames.length
    ) {
      alert("Duplicate subcategory names are not allowed.");
      return;
    }

    setSaving(true);

    const categoryData = {
      name: categoryName,
      icon: form.icon.trim(),
      image: form.image.trim(),
      subcategories: cleanedSubcategories,
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder) || 0,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        await updateDoc(
          doc(db, "categories", editingId),
          categoryData
        );
      } else {
        await addDoc(collection(db, "categories"), {
          ...categoryData,
          createdAt: serverTimestamp(),
        });
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      resetImageStates("");

      alert("Category saved successfully!");
    } catch (error) {
      console.error("Save category error:", error);
      alert("Unable to save category. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // CATEGORY ACTIVE / HIDDEN
  const toggleStatus = async (category) => {
    try {
      await updateDoc(doc(db, "categories", category.id), {
        isActive: category.isActive === false,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Status update error:", error);
      alert("Unable to update category status.");
    }
  };

  // CATEGORY ORDER
  const moveCategory = async (category, direction) => {
    const index = sortedCategories.findIndex(
      (item) => item.id === category.id
    );

    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= sortedCategories.length) {
      return;
    }

    const other = sortedCategories[nextIndex];

    try {
      await Promise.all([
        updateDoc(doc(db, "categories", category.id), {
          sortOrder: Number(other.sortOrder) || nextIndex + 1,
          updatedAt: serverTimestamp(),
        }),
        updateDoc(doc(db, "categories", other.id), {
          sortOrder: Number(category.sortOrder) || index + 1,
          updatedAt: serverTimestamp(),
        }),
      ]);
    } catch (error) {
      console.error("Category order error:", error);
      alert("Unable to change category order.");
    }
  };

  // DELETE CATEGORY
  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Delete "${category.name}" category? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "categories", category.id));
    } catch (error) {
      console.error("Delete category error:", error);
      alert("Unable to delete category.");
    }
  };

  return (
    <main className="category-management">

      {/* PAGE HEADER */}
      <section className="category-page-heading">
        <div>
          <span className="category-eyebrow">
            ALLORA / STORE MANAGEMENT
          </span>

          <h2>Category Management</h2>

          <p>
            Create, organize and manage your store collections.
          </p>
        </div>

        <button
          className="category-add-button"
          type="button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Category
        </button>
      </section>

      {/* SUMMARY */}
      <section className="category-summary">
        <div>
          <Tags size={23} />
          <span>Total Categories</span>
          <strong>{categories.length}</strong>
        </div>

        <div>
          <Eye size={23} />
          <span>Active Categories</span>
          <strong>{activeCount}</strong>
        </div>

        <div>
          <ImagePlus size={23} />
          <span>Total Subcategories</span>
          <strong>{totalSubcategories}</strong>
        </div>
      </section>

      {/* CATEGORY LIBRARY */}
      <section className="category-library">

        <div className="category-library-heading">
          <div>
            <h3>Your Categories</h3>
            <p>Manage your store collections and display order.</p>
          </div>

          <label className="category-search">
            <Search size={18} />
            <input
              name="categorySearch"
              type="search"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        {loading ? (
          <div className="category-message">
            <LoaderCircle className="category-spinner" size={30} />
            <p>Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="category-empty">
            <Tags size={42} />
            <h3>No Categories Yet</h3>
            <p>Create your first collection to get started.</p>

            <button type="button" onClick={openAddForm}>
              <Plus size={17} /> Create Category
            </button>
          </div>
        ) : (
          <div className="category-admin-grid">
            {filteredCategories.map((category) => {
              const categoryIndex = sortedCategories.findIndex(
                (item) => item.id === category.id
              );

              return (
                <article
                  className="category-admin-card"
                  key={category.id}
                >

                  <div className="category-admin-image">
                    {category.image ? (
                      <img
                        src={category.image}
                        alt={category.name}
                      />
                    ) : (
                      <div className="category-no-image">
                        <Tags size={35} />
                      </div>
                    )}

                    <span
                      className={
                        category.isActive === false
                          ? "category-status inactive"
                          : "category-status"
                      }
                    >
                      {category.isActive === false
                        ? "Hidden"
                        : "Published"}
                    </span>
                  </div>

                  <div className="category-admin-info">
                    <h3>
                      {category.icon ? `${category.icon} ` : ""}
                      {category.name}
                    </h3>

                    <p>
                      {category.subcategories?.length || 0} Subcategories
                    </p>

                    <div className="category-subcategory-preview">
                      {category.subcategories
                        ?.slice()
                        .sort((a, b) => a.sortOrder - b.sortOrder)
                        .slice(0, 4)
                        .map((sub, i) => (
                          <span key={`${sub.name}-${i}`}>
                            {sub.name}
                          </span>
                        ))}
                    </div>

                    <div className="category-card-actions">

                      <button
                        type="button"
                        onClick={() => openEditForm(category)}
                      >
                        <Pencil size={16} /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleStatus(category)}
                        aria-label="Toggle category visibility"
                      >
                        {category.isActive === false ? (
                          <Eye size={16} />
                        ) : (
                          <EyeOff size={16} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => moveCategory(category, -1)}
                        disabled={categoryIndex === 0}
                        aria-label="Move category up"
                      >
                        <ChevronUp size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => moveCategory(category, 1)}
                        disabled={
                          categoryIndex === sortedCategories.length - 1
                        }
                        aria-label="Move category down"
                      >
                        <ChevronDown size={17} />
                      </button>

                      <button
                        type="button"
                        className="category-delete"
                        onClick={() => handleDelete(category)}
                        aria-label="Delete category"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div
          className="category-modal-backdrop"
          onClick={() => {
            if (!saving && !uploadingImage) {
              setShowForm(false);
            }
          }}
        >
          <form
            className="category-modal"
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
          >

            <div className="category-modal-heading">
              <div>
                <span>ALLORA</span>
                <h2>
                  {editingId
                    ? "Edit Category"
                    : "Create New Category"}
                </h2>
                <p>Organize your collections professionally.</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!saving && !uploadingImage) {
                    setShowForm(false);
                  }
                }}
                aria-label="Close form"
              >
                <X size={22} />
              </button>
            </div>

            {/* CATEGORY NAME */}
            <label>
              Category Name *
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Cosmetics"
                required
                maxLength={60}
              />
            </label>

            {/* OPTIONAL EMOJI */}
            <label>
              Category Emoji (Optional)
              <input
                name="icon"
                value={form.icon}
                onChange={handleChange}
                placeholder="Example: 💄 (Optional)"
                maxLength={10}
              />
              <small>
                Emoji is optional. You can leave this empty.
              </small>
            </label>

            {/* CATEGORY IMAGE UPLOAD */}
            <div className="category-image-upload">
              <label className="category-image-label">
                Category Image
              </label>

              {imagePreview ? (
                <img
                  className="category-image-preview"
                  src={imagePreview}
                  alt="Category preview"
                />
              ) : (
                <div className="category-image-placeholder">
                  <ImagePlus size={35} />
                  <span>No category image selected</span>
                </div>
              )}

              <label
                className="category-image-select"
                htmlFor="category-image-input"
              >
                <ImagePlus size={18} />
                Choose Image
              </label>

              <input
                id="category-image-input"
                name="categoryImage"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                disabled={uploadingImage}
                hidden
              />

              {uploadingImage && (
                <div className="category-upload-status">
                  <LoaderCircle
                    className="category-spinner"
                    size={18}
                  />
                  Uploading image to Cloudinary...
                </div>
              )}

              {!uploadingImage && form.image && (
                <div className="category-upload-success">
                  <Check size={17} />
                  Image uploaded successfully
                </div>
              )}

              {imageError && (
                <div className="category-upload-error">
                  {imageError}
                </div>
              )}

              {selectedImageFile && !uploadingImage && (
                <button
                  type="button"
                  className="category-retry-upload"
                  onClick={() =>
                    uploadCategoryImage(selectedImageFile)
                  }
                >
                  <Upload size={16} />
                  Retry Image Upload
                </button>
              )}

              <small>
                PNG, JPG or WEBP · Maximum 5 MB
              </small>
            </div>

            {/* CATEGORY ORDER */}
            <label>
              Category Display Order
              <input
                name="sortOrder"
                type="number"
                min="0"
                value={form.sortOrder}
                onChange={handleChange}
              />
              <small>
                Lower number appears first.
              </small>
            </label>

            {/* SUBCATEGORY MANAGEMENT */}
            <div className="subcategory-editor">

              <div className="subcategory-editor-heading">
                <div>
                  <h3>Subcategories</h3>
                  <p>Add and arrange your subcategories.</p>
                </div>

                <button
                  type="button"
                  className="subcategory-add-button"
                  onClick={addSubcategory}
                >
                  <Plus size={16} />
                  Add Subcategory
                </button>
              </div>

              {form.subcategories.length === 0 ? (
                <div className="subcategory-empty">
                  No subcategories added yet.
                </div>
              ) : (
                <div className="subcategory-editor-list">
                  {form.subcategories.map((sub, index) => (
                    <div
                      className="subcategory-editor-row"
                      key={index}
                    >
                      <GripVertical
                        size={18}
                        className="subcategory-grip"
                      />

                      <div className="subcategory-input-area">
                        <input
                          value={sub.name}
                          onChange={(e) =>
                            updateSubcategory(
                              index,
                              "name",
                              e.target.value
                            )
                          }
                          placeholder={`Subcategory ${index + 1}`}
                          maxLength={60}
                          aria-label={`Subcategory ${index + 1} name`}
                        />

                        <span>Order: {index + 1}</span>
                      </div>

                      <div className="subcategory-row-actions">
                        <button
                          type="button"
                          onClick={() =>
                            moveSubcategory(index, -1)
                          }
                          disabled={index === 0}
                          aria-label="Move subcategory up"
                        >
                          <ChevronUp size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            moveSubcategory(index, 1)
                          }
                          disabled={
                            index === form.subcategories.length - 1
                          }
                          aria-label="Move subcategory down"
                        >
                          <ChevronDown size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateSubcategory(
                              index,
                              "isActive",
                              !sub.isActive
                            )
                          }
                          aria-label="Toggle subcategory visibility"
                        >
                          {sub.isActive ? (
                            <Eye size={17} />
                          ) : (
                            <EyeOff size={17} />
                          )}
                        </button>

                        <button
                          type="button"
                          className="subcategory-remove"
                          onClick={() =>
                            removeSubcategory(index)
                          }
                          aria-label="Remove subcategory"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <small>
                Use the arrow buttons to arrange the display order.
                Hidden subcategories remain saved.
              </small>

            </div>

            {/* CATEGORY STATUS */}
            <label className="category-active-field">
              <input
                name="isActive"
                type="checkbox"
                checked={form.isActive}
                onChange={handleChange}
              />
              Publish this category
            </label>

            <button
              className="category-save-button"
              type="submit"
              disabled={saving || uploadingImage}
            >
              {saving ? (
                <>
                  <LoaderCircle
                    className="category-spinner"
                    size={17}
                  />
                  Saving...
                </>
              ) : uploadingImage ? (
                <>
                  <LoaderCircle
                    className="category-spinner"
                    size={17}
                  />
                  Uploading Image...
                </>
              ) : (
                <>
                  <Check size={17} />
                  {editingId
                    ? "Update Category"
                    : "Save Category"}
                </>
              )}
            </button>

          </form>
        </div>
      )}

    </main>
  );
}
