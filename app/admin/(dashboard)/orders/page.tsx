"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiFilter,
  FiEye,
  FiChevronDown,
  FiChevronUp,
  FiLoader,
  FiTrash2,
} from "react-icons/fi";
import { onOrdersSnapshot, updateOrderStatus as updateOrderStatusFB, deleteOrder } from "@/lib/firebase-service";
import { Order } from "@/lib/types";
import toast from "react-hot-toast";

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

function PaymentBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    paid: "bg-green-100 text-green-700",
    unpaid: "bg-yellow-100 text-yellow-700",
    refunded: "bg-stone-100 text-stone-700",
  };
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[status] || "bg-stone-100 text-stone-700"}`}
    >
      {status}
    </span>
  );
}

export default function AdminOrdersPage() {
  const [orderList, setOrderList] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onOrdersSnapshot((orders) => {
      setOrderList(orders);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filteredOrders = orderList.filter((o) => {
    const matchesSearch =
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const updateOrderStatus = async (
    orderId: string,
    newStatus: Order["status"]
  ) => {
    try {
      await updateOrderStatusFB(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus}`);
    } catch {
      toast.error("Failed to update order status");
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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
      <div className="mb-6">
        <h1 className="text-2xl font-serif font-bold text-stone-900">Orders</h1>
        <p className="text-sm text-stone-500 mt-1">
          {filteredOrders.length} order{filteredOrders.length !== 1 ? "s" : ""}
        </p>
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
            placeholder="Search by name or order ID..."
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-10 pr-8 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600 appearance-none"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders List */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-3"
      >
        {filteredOrders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-xl border border-stone-200 overflow-hidden"
          >
            {/* Order Row */}
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 gap-3 cursor-pointer hover:bg-stone-50/50 transition-colors"
              onClick={() =>
                setExpandedOrder(
                  expandedOrder === order.id ? null : order.id
                )
              }
            >
              <div className="flex items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-stone-900">
                      {order.id}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-sm text-stone-600 mt-0.5">
                    {order.customerName}
                  </p>
                  <p className="text-xs text-stone-400">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-sm font-bold text-stone-900">
                    Rs. {order.total.toLocaleString()}
                  </span>
                  <div className="mt-0.5">
                    <PaymentBadge status={order.paymentStatus} />
                  </div>
                </div>
                {expandedOrder === order.id ? (
                  <FiChevronUp size={16} className="text-stone-400" />
                ) : (
                  <FiChevronDown size={16} className="text-stone-400" />
                )}
              </div>
            </div>

            {/* Expanded Details */}
            {expandedOrder === order.id && (
              <div className="border-t border-stone-100 p-4 sm:p-5 bg-stone-50/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-stone-500 text-xs uppercase tracking-wider">
                      Customer
                    </span>
                    <p className="font-medium text-stone-900 mt-1">
                      {order.customerName}
                    </p>
                    <p className="text-stone-500">{order.customerEmail}</p>
                    <p className="text-stone-500">{order.customerPhone}</p>
                  </div>
                  <div>
                    <span className="text-stone-500 text-xs uppercase tracking-wider">
                      Shipping Address
                    </span>
                    <p className="font-medium text-stone-900 mt-1">
                      {order.address}
                    </p>
                  </div>
                  <div>
                    <span className="text-stone-500 text-xs uppercase tracking-wider">
                      Order Summary
                    </span>
                    <div className="mt-1 space-y-1">
                      <div className="flex justify-between">
                        <span className="text-stone-500">Subtotal</span>
                        <span className="text-stone-900">
                          Rs. {order.subtotal.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Shipping</span>
                        <span className="text-stone-900">
                          {order.shipping === 0
                            ? "Free"
                            : `Rs. ${order.shipping.toLocaleString()}`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500">Tax</span>
                        <span className="text-stone-900">
                          Rs. {order.tax.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-stone-200 font-bold">
                        <span>Total</span>
                        <span>Rs. {order.total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Actions */}
                <div className="mt-4 pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <div>
                    <span className="text-stone-500 text-xs uppercase tracking-wider">
                      Update Status
                    </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {(
                        [
                          "pending",
                          "processing",
                          "shipped",
                          "delivered",
                          "cancelled",
                        ] as Order["status"][]
                      ).map((status) => (
                        <button
                          key={status}
                          onClick={() => updateOrderStatus(order.id, status)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                            order.status === status
                              ? "bg-amber-700 text-white"
                              : "bg-white border border-stone-200 text-stone-600 hover:border-amber-600 hover:text-amber-700"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      if (!confirm("Are you sure you want to delete this order?")) return;
                      try {
                        await deleteOrder(order.id);
                        toast.success("Order deleted");
                      } catch {
                        toast.error("Failed to delete order");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 transition-colors"
                  >
                    <FiTrash2 size={13} />
                    Delete Order
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {filteredOrders.length === 0 && (
          <div className="bg-white rounded-xl border border-stone-200 p-12 text-center text-stone-400">
            No orders found.
          </div>
        )}
      </motion.div>
    </div>
  );
}
