"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { onProductsSnapshot } from "@/lib/firebase-service";
import { Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import { FiArrowRight, FiLoader } from "react-icons/fi";

export default function FeaturedProducts() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onProductsSnapshot((products) => {
      setFeatured(products.filter((p) => p.featured).slice(0, 4));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <section className="py-20 bg-stone-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              Handpicked
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-bold text-stone-900">
              Featured Products
            </h2>
            <p className="mt-3 text-stone-500 max-w-md">
              Our most loved pieces, selected just for you
            </p>
          </div>
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-amber-700 hover:text-amber-800 transition-colors"
          >
            View All <FiArrowRight size={14} />
          </Link>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <FiLoader size={24} className="animate-spin text-amber-700" />
          </div>
        ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        )}

        {/* Mobile View All */}
        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-amber-700"
          >
            View All Products <FiArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
