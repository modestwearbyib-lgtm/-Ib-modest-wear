"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiDollarSign,
  FiShoppingCart,
  FiPackage,
  FiUsers,
  FiTrendingUp,
  FiTrendingDown,
  FiArrowRight,
  FiLoader,
} from "react-icons/fi";
import Link from "next/link";
import {
  onOrdersSnapshot,
  onProductsSnapshot,
  onCustomersSnapshot,
} from "@/lib/firebase-service";
import { Order, Product, Customer } from "@/lib/types";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    processing: "bg-blue-100 text-blue-700",
    shipped: "bg-indigo-100 text-indigo-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[status] || "bg-stone-100 text-stone-700"}`}
    >
      {status}
    </span>
  );
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let loaded = 0;
    const checkLoaded = () => {
      loaded++;
      if (loaded >= 3) setLoading(false);
    };

    const unsubOrders = onOrdersSnapshot((o) => { setOrders(o); checkLoaded(); });
    const unsubProducts = onProductsSnapshot((p) => { setProducts(p); checkLoaded(); });
    const unsubCustomers = onCustomersSnapshot((c) => { setCustomers(c); checkLoaded(); });

    return () => {
      unsubOrders();
      unsubProducts();
      unsubCustomers();
    };
  }, []);

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const statCards = [
    {
      label: "Total Revenue",
      value: `Rs. ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      icon: FiDollarSign,
      color: "bg-green-50 text-green-600",
      iconBg: "bg-green-100",
    },
    {
      label: "Total Orders",
      value: orders.length.toString(),
      icon: FiShoppingCart,
      color: "bg-blue-50 text-blue-600",
      iconBg: "bg-blue-100",
    },
    {
      label: "Products",
      value: products.length.toString(),
      icon: FiPackage,
      color: "bg-amber-50 text-amber-600",
      iconBg: "bg-amber-100",
    },
    {
      label: "Customers",
      value: customers.length.toString(),
      icon: FiUsers,
      color: "bg-purple-50 text-purple-600",
      iconBg: "bg-purple-100",
    },
  ];

  // Calculate simple weekly sales from orders in last 7 days
  const now = new Date();
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const recentSalesData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - i));
    const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const dayTotal = orders
      .filter((o) => {
        const orderDate = new Date(o.createdAt);
        return orderDate >= dayStart && orderDate < dayEnd && o.status !== "cancelled";
      })
      .reduce((sum, o) => sum + o.total, 0);

    return { day: dayNames[dayStart.getDay()], amount: dayTotal };
  });

  const maxSale = Math.max(...recentSalesData.map((d) => d.amount), 1);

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
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-stone-900">
          Dashboard
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Welcome back! Here&apos;s what&apos;s happening with your store.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-xl p-5 border border-stone-200"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-stone-500">{stat.label}</span>
              <div
                className={`w-9 h-9 rounded-lg ${stat.iconBg} flex items-center justify-center`}
              >
                <stat.icon size={16} className={stat.color.split(" ")[1]} />
              </div>
            </div>
            <div className="text-2xl font-bold text-stone-900">{stat.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 bg-white rounded-xl p-6 border border-stone-200"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-stone-900">
                Weekly Sales
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Revenue over the past 7 days
              </p>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="flex items-end gap-3 h-48">
            {recentSalesData.map((item) => (
              <div
                key={item.day}
                className="flex-1 flex flex-col items-center gap-2"
              >
                <span className="text-xs font-medium text-stone-600">
                  Rs. {(item.amount / 1000).toFixed(1)}k
                </span>
                <div
                  className="w-full bg-amber-200 rounded-t-lg hover:bg-amber-400 transition-colors cursor-pointer relative group"
                  style={{
                    height: `${(item.amount / maxSale) * 100}%`,
                    minHeight: "8px",
                  }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    Rs. {item.amount.toLocaleString()}
                  </div>
                </div>
                <span className="text-xs text-stone-400">{item.day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl p-6 border border-stone-200"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-stone-900">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs text-amber-700 font-medium hover:text-amber-800 flex items-center gap-1"
            >
              View All <FiArrowRight size={12} />
            </Link>
          </div>

          <div className="space-y-3">
            {orders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between py-2 border-b border-stone-50 last:border-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-stone-900 truncate">
                    {order.customerName}
                  </p>
                  <p className="text-xs text-stone-400">{order.id}</p>
                </div>
                <div className="text-right flex-shrink-0 ml-3">
                  <p className="text-sm font-semibold text-stone-900">
                    Rs. {order.total.toLocaleString()}
                  </p>
                  <StatusBadge status={order.status} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
