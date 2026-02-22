"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiMail,
  FiPhone,
  FiCalendar,
  FiShoppingBag,
  FiDollarSign,
  FiLoader,
  FiTrash2,
} from "react-icons/fi";
import { onCustomersSnapshot, deleteCustomer } from "@/lib/firebase-service";
import { Customer } from "@/lib/types";
import toast from "react-hot-toast";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const unsub = onCustomersSnapshot((c) => {
      setCustomers(c);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-serif font-bold text-stone-900">
          Customers
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          {filteredCustomers.length} customer
          {filteredCustomers.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <FiSearch
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
        />
        <input
          type="text"
          placeholder="Search customers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full max-w-md pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
        />
      </div>

      {/* Customers Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <FiLoader size={24} className="animate-spin text-amber-700" />
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.map((customer, index) => (
          <motion.div
            key={customer.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className="bg-white rounded-xl p-5 border border-stone-200 hover:border-amber-200 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-sm flex-shrink-0">
                {customer.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-stone-900 truncate">
                  {customer.name}
                </h3>
                <p className="text-xs text-stone-400">{customer.id}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <FiMail size={12} className="text-stone-400" />
                <span className="truncate">{customer.email}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <FiPhone size={12} className="text-stone-400" />
                <span>{customer.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <FiCalendar size={12} className="text-stone-400" />
                <span>
                  Joined{" "}
                  {new Date(customer.joinedAt).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
                  <FiShoppingBag size={12} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-stone-400">Orders</p>
                  <p className="text-sm font-semibold text-stone-900">
                    {customer.totalOrders}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-green-50 flex items-center justify-center">
                  <FiDollarSign size={12} className="text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-stone-400">Spent</p>
                  <p className="text-sm font-semibold text-stone-900">
                    Rs. {customer.totalSpent.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Delete */}
            <div className="mt-3 pt-3 border-t border-stone-100">
              <button
                onClick={async () => {
                  if (!confirm(`Delete customer "${customer.name}"?`)) return;
                  try {
                    await deleteCustomer(customer.id);
                    toast.success("Customer deleted");
                  } catch {
                    toast.error("Failed to delete customer");
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 transition-colors"
              >
                <FiTrash2 size={12} />
                Delete Customer
              </button>
            </div>
          </motion.div>
        ))}
      </div>
      )}

      {filteredCustomers.length === 0 && !loading && (
        <div className="bg-white rounded-xl border border-stone-200 p-12 text-center text-stone-400">
          No customers found.
        </div>
      )}
    </div>
  );
}
