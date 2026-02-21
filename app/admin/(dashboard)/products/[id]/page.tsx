"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiSave, FiChevronLeft, FiPlus, FiX, FiLoader } from "react-icons/fi";
import { getProductById, updateProduct as updateProductFB, onCategoriesSnapshot } from "@/lib/firebase-service";
import { Product, Category } from "@/lib/types";
import toast from "react-hot-toast";
import Link from "next/link";

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);
  const [newSize, setNewSize] = useState("");
  const [newColor, setNewColor] = useState("");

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
    newArrival: false,
  });

  useEffect(() => {
    const unsubCats = onCategoriesSnapshot((cats) => setCategories(cats));

    async function loadProduct() {
      const id = params.id as string;
      const p = await getProductById(id);
      if (p) {
        setProduct(p);
        setForm({
          name: p.name,
          price: p.price.toString(),
          originalPrice: p.originalPrice?.toString() || "",
          description: p.description,
          category: p.category,
          sizes: p.sizes,
          colors: p.colors,
          inStock: p.inStock,
          featured: p.featured,
          newArrival: p.newArrival,
        });
      }
      setLoading(false);
    }
    loadProduct();

    return () => unsubCats();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <FiLoader size={24} className="animate-spin text-amber-700" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h1 className="text-xl font-bold text-stone-900">Product not found</h1>
        <Link
          href="/admin/products"
          className="mt-4 inline-flex items-center gap-1 text-amber-700 text-sm"
        >
          <FiChevronLeft size={14} /> Back to Products
        </Link>
      </div>
    );
  }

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
    setSaving(true);
    try {
      await updateProductFB(product!.id, {
        name: form.name,
        price: parseFloat(form.price),
        ...(form.originalPrice ? { originalPrice: parseFloat(form.originalPrice) } : {}),
        description: form.description,
        category: form.category,
        sizes: form.sizes,
        colors: form.colors,
        inStock: form.inStock,
        featured: form.featured,
        newArrival: form.newArrival,
      });
      toast.success("Product updated successfully!");
      router.push("/admin/products");
    } catch {
      toast.error("Failed to update product");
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
          Edit Product
        </h1>
        <p className="text-sm text-stone-500 mt-1">{product.name}</p>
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
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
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
                value={form.originalPrice}
                onChange={(e) =>
                  setForm({ ...form, originalPrice: e.target.value })
                }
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
                <button type="button" onClick={() => handleRemoveSize(size)} className="hover:text-red-500">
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
              placeholder="Add size..."
              className="flex-1 px-4 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
            <button type="button" onClick={handleAddSize} className="px-3 py-2 bg-stone-100 text-stone-600 rounded-lg hover:bg-stone-200 transition-colors">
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
                <button type="button" onClick={() => handleRemoveColor(color)} className="hover:text-red-500">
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
              placeholder="Add color..."
              className="flex-1 px-4 py-2 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
            <button type="button" onClick={handleAddColor} className="px-3 py-2 bg-stone-100 text-stone-600 rounded-lg hover:bg-stone-200 transition-colors">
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
              <input type="checkbox" checked={form.inStock} onChange={(e) => setForm({ ...form, inStock: e.target.checked })} className="w-4 h-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600" />
              <span className="text-sm text-stone-700">In Stock</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="w-4 h-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600" />
              <span className="text-sm text-stone-700">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.newArrival} onChange={(e) => setForm({ ...form, newArrival: e.target.checked })} className="w-4 h-4 rounded border-stone-300 text-amber-700 focus:ring-amber-600" />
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
            {saving ? "Saving..." : "Update Product"}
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
