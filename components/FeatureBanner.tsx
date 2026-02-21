"use client";

import { motion } from "framer-motion";
import { FiTruck, FiRefreshCw, FiShield, FiHeart } from "react-icons/fi";

const features = [
  {
    icon: FiTruck,
    title: "Free Shipping",
    description: "On all orders over Rs. 5,000",
  },
  {
    icon: FiRefreshCw,
    title: "Easy Returns",
    description: "30-day return policy",
  },
  {
    icon: FiShield,
    title: "Secure Payment",
    description: "100% secure checkout",
  },
  {
    icon: FiHeart,
    title: "Premium Quality",
    description: "Handpicked fabrics",
  },
];

export default function FeatureBanner() {
  return (
    <section className="py-16 bg-white border-y border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="flex flex-col items-center text-center gap-3"
            >
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-700">
                <feature.icon size={22} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-stone-900">
                  {feature.title}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
