"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { onCategoriesSnapshot } from "@/lib/firebase-service";
import { Category } from "@/lib/types";
import { FiArrowRight, FiLoader } from "react-icons/fi";

export default function CategorySection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onCategoriesSnapshot((cats) => {
      setCategories(cats);
      setLoading(false);
    });
    return () => unsub();
  }, []);
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
            Browse
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-bold text-stone-900">
            Shop by Category
          </h2>
          <p className="mt-3 text-stone-500 max-w-md mx-auto">
            Explore our carefully curated categories of modest fashion essentials
          </p>
        </div>

        {/* Category Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <FiLoader size={24} className="animate-spin text-amber-700" />
          </div>
        ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Link
                href={`/products?category=${category.slug}`}
                className="group block relative aspect-[3/4] rounded-2xl overflow-hidden"
              >
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  sizes="(max-width: 640px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                  <h3 className="text-lg font-semibold text-white">
                    {category.name}
                  </h3>
                  <div className="flex items-center gap-1 mt-1 text-amber-300 text-sm font-medium opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    Shop Now <FiArrowRight size={14} />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
