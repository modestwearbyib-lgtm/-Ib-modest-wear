"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiHeart, FiAward, FiUsers, FiArrowRight } from "react-icons/fi";

const values = [
  {
    icon: FiHeart,
    title: "Modesty First",
    description:
      "We believe fashion and modesty go hand in hand. Every piece is designed with coverage, comfort, and style in mind.",
  },
  {
    icon: FiAward,
    title: "Premium Quality",
    description:
      "We source the finest fabrics and work with skilled artisans to ensure every garment meets our high standards.",
  },
  {
    icon: FiUsers,
    title: "Community Driven",
    description:
      "Built by and for the modest fashion community. Your feedback shapes our collections and inspires our designs.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero */}
      <section className="relative bg-stone-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-stone-900 via-stone-800 to-amber-900/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              Our Story
            </span>
            <h1 className="mt-4 text-4xl sm:text-5xl font-serif font-bold leading-tight">
              Fashion That Honors
              <br />
              <span className="text-amber-400">Who You Are</span>
            </h1>
            <p className="mt-6 text-lg text-stone-300 leading-relaxed">
              IB Modest Wear was born from a simple belief: every woman deserves
              access to beautiful, high-quality modest fashion that makes her
              feel confident and empowered.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
                <Image
                  src="/hero-abaya.jpg"
                  alt="Woman wearing elegant navy blue embroidered abaya with hijab"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-6"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
                How It Started
              </span>
              <h2 className="text-3xl font-serif font-bold text-stone-900">
                From a Dream to a Movement
              </h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  What started as a personal quest to find stylish, modest
                  clothing has grown into a beloved brand serving thousands of
                  women across Pakistan and beyond.
                </p>
                <p>
                  We understand the struggle of finding modest fashion that
                  doesn&apos;t compromise on style or quality. That&apos;s why
                  every piece in our collection is thoughtfully designed to be
                  on-trend while respecting the values of modest dressing.
                </p>
                <p>
                  Today, IB Modest Wear offers a curated selection of hijabs,
                  abayas, modest dresses, and prayer wear — all crafted from
                  premium fabrics and designed for the modern woman.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              What We Stand For
            </span>
            <h2 className="mt-2 text-3xl font-serif font-bold text-stone-900">
              Our Values
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="text-center p-8 rounded-2xl bg-stone-50"
              >
                <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 flex items-center justify-center text-amber-700 mb-4">
                  <value.icon size={24} />
                </div>
                <h3 className="text-lg font-semibold text-stone-900">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm text-stone-500 leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-amber-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-serif font-bold text-stone-900">
            Ready to Explore?
          </h2>
          <p className="mt-4 text-stone-600 leading-relaxed">
            Discover our latest collection of modest fashion essentials crafted
            with love and attention to detail.
          </p>
          <Link
            href="/products"
            className="mt-8 inline-flex items-center gap-2 bg-stone-900 text-white px-8 py-3.5 rounded-full text-sm font-medium hover:bg-amber-700 transition-colors"
          >
            Shop Now <FiArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
