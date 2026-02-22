"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiX,
  FiUpload,
  FiLoader,
  FiImage,
  FiGrid,
} from "react-icons/fi";
import {
  onCategoriesSnapshot,
  addCategory,
  updateCategory,
  deleteCategory,
  uploadProductImage,
} from "@/lib/firebase-service";
import { Category } from "@/lib/types";
import toast from "react-hot-toast";

interface CategoryForm {
  name: string;
  slug: string;
  description: string;
  image: string;
}

const emptyForm: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  image: "",
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = onCategoriesSnapshot((cats) => {
      setCategories(cats);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const generateSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();

  const openAddModal = () => {
    setEditing(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview("");
    setShowModal(true);
  };

  const openEditModal = (cat: Category) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      image: cat.image,
    });
    setImageFile(null);
    setImagePreview(cat.image);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview("");
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      slug: editing ? prev.slug : generateSlug(name),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.slug) {
      toast.error("Name and slug are required");
      return;
    }

    setSaving(true);
    try {
      let imageUrl = form.image;

      // Upload new image if selected
      if (imageFile) {
        setUploading(true);
        imageUrl = await uploadProductImage(imageFile);
        setUploading(false);
      }

      if (!imageUrl) {
        toast.error("Please upload a category image");
        setSaving(false);
        return;
      }

      const categoryData = {
        name: form.name,
        slug: form.slug,
        description: form.description,
        image: imageUrl,
      };

      if (editing) {
        await updateCategory(editing.id, categoryData);
        toast.success("Category updated!");
      } else {
        await addCategory(categoryData);
        toast.success("Category added!");
      }

      closeModal();
    } catch {
      toast.error("Failed to save category");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    setDeleting(id);
    try {
      await deleteCategory(id);
      toast.success("Category deleted!");
    } catch {
      toast.error("Failed to delete category");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            Categories
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Manage your product categories and their images
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-amber-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-amber-800 transition-colors"
        >
          <FiPlus size={16} />
          Add Category
        </button>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <FiLoader size={24} className="animate-spin text-amber-700" />
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-stone-200">
          <FiGrid size={48} className="mx-auto text-stone-300 mb-4" />
          <h3 className="text-lg font-semibold text-stone-900">
            No categories yet
          </h3>
          <p className="text-sm text-stone-500 mt-1 mb-4">
            Add your first category to organize products
          </p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-amber-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-amber-800 transition-colors"
          >
            <FiPlus size={16} />
            Add Category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <motion.div
              key={cat.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden group"
            >
              {/* Image */}
              <div className="relative aspect-[4/3] bg-stone-100">
                {cat.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <FiImage size={32} className="text-stone-300" />
                  </div>
                )}
                {/* Action overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={() => openEditModal(cat)}
                    className="p-2 bg-white rounded-lg text-stone-700 hover:text-amber-700 transition-colors"
                  >
                    <FiEdit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    disabled={deleting === cat.id}
                    className="p-2 bg-white rounded-lg text-stone-700 hover:text-red-600 transition-colors"
                  >
                    {deleting === cat.id ? (
                      <FiLoader size={16} className="animate-spin" />
                    ) : (
                      <FiTrash2 size={16} />
                    )}
                  </button>
                </div>
              </div>
              {/* Info */}
              <div className="p-4">
                <h3 className="font-semibold text-stone-900">{cat.name}</h3>
                <p className="text-xs text-stone-400 mt-0.5">/{cat.slug}</p>
                {cat.description && (
                  <p className="text-sm text-stone-500 mt-2 line-clamp-2">
                    {cat.description}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-stone-200">
                <h2 className="text-lg font-serif font-bold text-stone-900">
                  {editing ? "Edit Category" : "Add Category"}
                </h2>
                <button
                  onClick={closeModal}
                  className="p-2 text-stone-400 hover:text-stone-600 transition-colors"
                >
                  <FiX size={18} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Category Image *
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="relative aspect-video rounded-xl border-2 border-dashed border-stone-300 hover:border-amber-500 transition-colors cursor-pointer overflow-hidden bg-stone-50"
                  >
                    {imagePreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-stone-400">
                        <FiUpload size={24} className="mb-2" />
                        <span className="text-sm">Click to upload image</span>
                        <span className="text-xs mt-1">
                          JPG, PNG (recommended 600×700)
                        </span>
                      </div>
                    )}
                    {uploading && (
                      <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                        <FiLoader
                          size={24}
                          className="animate-spin text-amber-700"
                        />
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                  />
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Hijabs"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none text-sm"
                    required
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Slug *
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="e.g. hijabs"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none text-sm"
                    required
                  />
                  <p className="text-xs text-stone-400 mt-1">
                    URL-friendly name (auto-generated from name)
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Brief description of this category"
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none text-sm resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-stone-300 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-amber-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-amber-800 transition-colors disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <FiLoader size={16} className="animate-spin" />
                        {uploading ? "Uploading..." : "Saving..."}
                      </>
                    ) : editing ? (
                      "Update Category"
                    ) : (
                      "Add Category"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
