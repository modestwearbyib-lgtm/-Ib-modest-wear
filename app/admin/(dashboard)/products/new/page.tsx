"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FiSave, FiChevronLeft, FiPlus, FiX, FiUpload, FiLoader } from "react-icons/fi";
import { addProduct, onCategoriesSnapshot, uploadProductImage } from "@/lib/firebase-service";
import { Category } from "@/lib/types";
import toast from "react-hot-toast";
import Link from "next/link";

export default function NewProductPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const unsub = onCategoriesSnapshot((cats) => setCategories(cats));
    return () => unsub();
  }, []);

  const [form, setForm] = useState({
    name: "",
    price: "",
    originalPrice: "",
    description: "",
    category: "",
    sizes: [] as string[],
    colors: [] as string[],
    inStock: true,
    featured: false,
    newArrival: true,
  });

  const [newSize, setNewSize] = useState("");
  const [newColor, setNewColor] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setImageFiles((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleRemoveImage = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddSize = () => {
    if (newSize.trim() && !form.sizes.includes(newSize.trim())) {
      setForm((prev) => ({ ...prev, sizes: [...prev.sizes, newSize.trim()] }));
      setNewSize("");
    }
  };

  const handleRemoveSize = (size: string) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.filter((s) => s !== size),
    }));
  };

  const handleAddColor = () => {
    if (newColor.trim() && !form.colors.includes(newColor.trim())) {
      setForm((prev) => ({
        ...prev,
        colors: [...prev.colors, newColor.trim()],
      }));
      setNewColor("");
    }
  };

  const handleRemoveColor = (color: string) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.filter((c) => c !== color),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.price || !form.category) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (imageFiles.length === 0) {
      toast.error("Please upload at least one product image");
      return;
    }

    setSaving(true);

    try {
      // Upload all images to Firebase Storage
      setUploading(true);
      const imageUrls = await Promise.all(
        imageFiles.map((file) => uploadProductImage(file))
      );
      setUploading(false);

      await addProduct({
        name: form.name,
        price: parseFloat(form.price),
        ...(form.originalPrice ? { originalPrice: parseFloat(form.originalPrice) } : {}),
        description: form.description,
        category: form.category,
        images: imageUrls,
        sizes: form.sizes,
        colors: form.colors,
        inStock: form.inStock,
        featured: form.featured,
        newArrival: form.newArrival,
        rating: 0,
      });
      toast.success("Product created successfully!");
      router.push("/admin/products");
    } catch {
      toast.error("Failed to create product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-amber-700 transition-colors mb-3"
        >
          <FiChevronLeft size={14} /> Back to Products
        </Link>
        <h1 className="text-2xl font-serif font-bold text-stone-900">
          Add New Product
        </h1>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* Basic Info */}
        <div className="bg-white rounded-xl p-6 border border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            Basic Information
          </h2>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Silk Chiffon Hijab"
              className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={4}
              placeholder="Describe the product..."
              className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Product Images */}
        <div className="bg-white rounded-xl p-6 border border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            Product Images <span className="text-red-500">*</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {imagePreviews.map((preview, index) => (
              <div key={index} className="relative group aspect-[3/4] rounded-lg overflow-hidden border border-stone-200">
                <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <FiX size={14} />
                </button>
                {index === 0 && (
                  <span className="absolute bottom-2 left-2 text-[10px] font-semibold uppercase bg-amber-700 text-white px-2 py-0.5 rounded">
                    Main
                  </span>
                )}
              </div>
            ))}

            <label className="flex flex-col items-center justify-center aspect-[3/4] rounded-lg border-2 border-dashed border-stone-300 hover:border-amber-600 cursor-pointer transition-colors bg-stone-50 hover:bg-amber-50">
              <FiUpload size={24} className="text-stone-400 mb-2" />
              <span className="text-xs text-stone-500 text-center px-2">Click to upload images</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageSelect}
                className="hidden"
              />
            </label>
          </div>

          <p className="text-xs text-stone-400">
            Upload product images. The first image will be the main display image. Recommended: 600x700px or similar aspect ratio.
          </p>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-xl p-6 border border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            Pricing
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Price (Rs.) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0.00"
                className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Original Price (Rs.)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.originalPrice}
                onChange={(e) =>
                  setForm({ ...form, originalPrice: e.target.value })
                }
                placeholder="0.00 (optional, for sale items)"
                className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>
        </div>

        {/* Sizes */}
        <div className="bg-white rounded-xl p-6 border border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            Sizes
          </h2>

          <div className="flex flex-wrap gap-2 mb-2">
            {form.sizes.map((size) => (
              <span
                key={size}
                className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 text-sm font-medium rounded-full"
              >
                {size}
                <button
                  type="button"
                  onClick={() => handleRemoveSize(size)}
                  className="hover:text-red-500"
                >
                  <FiX size={12} />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newSize}
              onChange={(e) => setNewSize(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSize())}
              placeholder="e.g. S, M, L, One Size"
              className="flex-1 px-4 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
            <button
              type="button"
              onClick={handleAddSize}
              className="px-3 py-2 bg-stone-100 text-stone-600 rounded-lg hover:bg-stone-200 transition-colors"
            >
              <FiPlus size={16} />
            </button>
          </div>
        </div>

        {/* Colors */}
        <div className="bg-white rounded-xl p-6 border border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            Colors
          </h2>

          <div className="flex flex-wrap gap-2 mb-2">
            {form.colors.map((color) => (
              <span
                key={color}
                className="inline-flex items-center gap-1 px-3 py-1 bg-stone-100 text-stone-700 text-sm font-medium rounded-full"
              >
                {color}
                <button
                  type="button"
                  onClick={() => handleRemoveColor(color)}
                  className="hover:text-red-500"
                >
                  <FiX size={12} />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddColor())}
              placeholder="e.g. Black, Ivory, Dusty Rose"
              className="flex-1 px-4 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
            <button
              type="button"
              onClick={handleAddColor}
              className="px-3 py-2 bg-stone-100 text-stone-600 rounded-lg hover:bg-stone-200 transition-colors"
            >
              <FiPlus size={16} />
            </button>
          </div>
        </div>

        {/* Options */}
        <div className="bg-white rounded-xl p-6 border border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            Options
          </h2>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(e) =>
                  setForm({ ...form, inStock: e.target.checked })
                }
                className="w-4 h-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600"
              />
              <span className="text-sm text-stone-700">In Stock</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
                className="w-4 h-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600"
              />
              <span className="text-sm text-stone-700">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.newArrival}
                onChange={(e) =>
                  setForm({ ...form, newArrival: e.target.checked })
                }
                className="w-4 h-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600"
              />
              <span className="text-sm text-stone-700">New Arrival</span>
            </label>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-amber-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-amber-800 transition-colors disabled:opacity-50"
          >
            <FiSave size={16} />
            {uploading ? "Uploading Images..." : saving ? "Saving..." : "Create Product"}
          </button>
          <Link
            href="/admin/products"
            className="inline-flex items-center px-6 py-2.5 border border-stone-200 rounded-lg text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </motion.form>
    </div>
  );
}
