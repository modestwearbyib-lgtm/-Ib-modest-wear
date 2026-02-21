"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiFilter,
  FiStar,
  FiLoader,
} from "react-icons/fi";
import {
  onProductsSnapshot,
  onCategoriesSnapshot,
  deleteProduct as deleteProductFB,
  updateProduct,
} from "@/lib/firebase-service";
import { Product, Category } from "@/lib/types";
import toast from "react-hot-toast";

export default function AdminProductsPage() {
  const [productList, setProductList] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  useEffect(() => {
    const unsubProducts = onProductsSnapshot((products) => {
      setProductList(products);
      setLoading(false);
    });
    const unsubCategories = onCategoriesSnapshot((cats) => {
      setCategories(cats);
    });
    return () => {
      unsubProducts();
      unsubCategories();
    };
  }, []);

  const filteredProducts = productList.filter((p) => {
    const matchesSearch = p.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      filterCategory === "all" || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id: string) => {
    try {
      await deleteProductFB(id);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
  };

  const toggleStock = async (id: string) => {
    const product = productList.find((p) => p.id === id);
    if (!product) return;
    try {
      await updateProduct(id, { inStock: !product.inStock });
      toast.success("Stock status updated");
    } catch {
      toast.error("Failed to update stock status");
    }
  };

  const toggleFeatured = async (id: string) => {
    const product = productList.find((p) => p.id === id);
    if (!product) return;
    try {
      await updateProduct(id, { featured: !product.featured });
      toast.success("Featured status updated");
    } catch {
      toast.error("Failed to update featured status");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <FiLoader size={24} className="animate-spin text-amber-700" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            Products
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            {filteredProducts.length} product
            {filteredProducts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 bg-amber-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-amber-800 transition-colors"
        >
          <FiPlus size={16} />
          Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FiSearch
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
          />
        </div>
        <div className="relative">
          <FiFilter
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="pl-10 pr-8 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600 appearance-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl border border-stone-200 overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-100 bg-stone-50">
                <th className="text-left py-3 px-4 font-medium text-stone-500">
                  Product
                </th>
                <th className="text-left py-3 px-4 font-medium text-stone-500 hidden md:table-cell">
                  Category
                </th>
                <th className="text-left py-3 px-4 font-medium text-stone-500">
                  Price
                </th>
                <th className="text-center py-3 px-4 font-medium text-stone-500 hidden sm:table-cell">
                  Rating
                </th>
                <th className="text-center py-3 px-4 font-medium text-stone-500">
                  Status
                </th>
                <th className="text-center py-3 px-4 font-medium text-stone-500 hidden sm:table-cell">
                  Featured
                </th>
                <th className="text-right py-3 px-4 font-medium text-stone-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-stone-50 hover:bg-stone-50/50 transition-colors"
                >
                  {/* Product Info */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-stone-900 truncate max-w-[200px]">
                          {product.name}
                        </p>
                        <p className="text-xs text-stone-400">
                          {product.sizes.length} size
                          {product.sizes.length !== 1 ? "s" : ""} ·{" "}
                          {product.colors.length} color
                          {product.colors.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="py-3 px-4 hidden md:table-cell">
                    <span className="capitalize text-stone-600">
                      {product.category.replace("-", " ")}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="py-3 px-4">
                    <div>
                      <span className="font-semibold text-stone-900">
                        Rs. {product.price.toLocaleString()}
                      </span>
                      {product.originalPrice && (
                        <span className="block text-xs text-stone-400 line-through">
                          Rs. {product.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Rating */}
                  <td className="py-3 px-4 text-center hidden sm:table-cell">
                    <div className="flex items-center justify-center gap-1">
                      <FiStar
                        size={12}
                        className="text-amber-500 fill-amber-500"
                      />
                      <span className="text-stone-600">{product.rating}</span>
                    </div>
                  </td>

                  {/* Stock Status */}
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => toggleStock(product.id)}
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        product.inStock
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-red-100 text-red-700 hover:bg-red-200"
                      } transition-colors`}
                    >
                      {product.inStock ? "In Stock" : "Out of Stock"}
                    </button>
                  </td>

                  {/* Featured */}
                  <td className="py-3 px-4 text-center hidden sm:table-cell">
                    <button
                      onClick={() => toggleFeatured(product.id)}
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        product.featured
                          ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
                          : "bg-stone-100 text-stone-500 hover:bg-stone-200"
                      } transition-colors`}
                    >
                      {product.featured ? "Featured" : "Regular"}
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="p-2 text-stone-400 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit2 size={14} />
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredProducts.length === 0 && (
            <div className="py-12 text-center text-stone-400">
              No products found.
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
