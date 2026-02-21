"use client";

import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function Newsletter() {
  return (
    <section className="py-20 bg-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-500">
            Stay Connected
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-bold text-white">
            Join Our Community
          </h2>
          <p className="mt-4 text-stone-400 leading-relaxed">
            Subscribe to get exclusive access to new arrivals, styling tips, and
            special offers. Be the first to know about our latest modest fashion
            collections.
          </p>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-5 py-3 rounded-full bg-stone-800 border border-stone-700 text-white placeholder:text-stone-500 focus:outline-none focus:border-amber-600 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-amber-700 text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-amber-600 transition-colors"
            >
              Subscribe
              <FiArrowRight size={14} />
            </button>
          </form>

          <p className="mt-4 text-xs text-stone-600">
            No spam, unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
}
