"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiTrash2,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiArrowRight,
  FiUser,
  FiPhone,
  FiMail,
  FiMapPin,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { createOrder, getStoreSettings, StoreSettings, defaultSettings } from "@/lib/firebase-service";
import toast from "react-hot-toast";

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, totalPrice, clearCart } =
    useCart();

  const [showCheckout, setShowCheckout] = useState(false);
  const [sending, setSending] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    getStoreSettings().then(setSettings);
  }, []);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-stone-100 flex items-center justify-center text-stone-400 mb-4">
            <FiShoppingBag size={32} />
          </div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            Your Cart is Empty
          </h1>
          <p className="mt-2 text-stone-500">
            Looks like you haven&apos;t added anything yet.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 bg-stone-900 text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-amber-700 transition-colors"
          >
            Continue Shopping
            <FiArrowRight size={14} />
          </Link>
        </motion.div>
      </div>
    );
  }

  const shipping = totalPrice >= parseFloat(settings.freeShippingThreshold || "50") ? 0 : parseFloat(settings.shippingFee || "5.99");
  const tax = totalPrice * (parseFloat(settings.taxRate || "8") / 100);
  const orderTotal = totalPrice + shipping + tax;

  const handleCheckout = async () => {
    if (!customer.name || !customer.phone) {
      toast.error("Please fill in your name and phone number");
      return;
    }

    setSending(true);

    try {
      // Save order to Firebase
      const orderId = await createOrder({
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        address: customer.address,
        items: items.map((item) => ({
          product: item.product,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
        })),
        subtotal: totalPrice,
        shipping,
        tax,
        total: orderTotal,
        status: "pending",
        paymentStatus: "unpaid",
      });

      // Build WhatsApp message
      const itemLines = items
        .map(
          (item) =>
            `• ${item.product.name} (${item.selectedSize}, ${item.selectedColor}) x${item.quantity} - Rs. ${(item.product.price * item.quantity).toLocaleString()}`
        )
        .join("\n");

      const message = `🛍️ *New Order from IB Modest Wear*

📋 *Order ID:* ${orderId}

👤 *Customer:* ${customer.name}
📞 *Phone:* ${customer.phone}
📧 *Email:* ${customer.email || "N/A"}
📍 *Address:* ${customer.address || "N/A"}

🛒 *Order Items:*
${itemLines}

💰 *Subtotal:* Rs. ${totalPrice.toLocaleString()}
🚚 *Shipping:* ${shipping === 0 ? "Free" : `Rs. ${shipping.toLocaleString()}`}
📊 *Tax:* Rs. ${tax.toLocaleString()}
✅ *Total:* Rs. ${orderTotal.toLocaleString()}

Thank you for your order! 🙏`;

      // Clean WhatsApp number
      const whatsappNumber = settings.whatsappNumber.replace(/[^0-9+]/g, "").replace("+", "");
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

      // Clear cart
      clearCart();
      toast.success("Order placed! Redirecting to WhatsApp...");

      // Open WhatsApp
      window.open(whatsappUrl, "_blank");
    } catch (error) {
      console.error("Order error:", error);
      toast.error("Failed to place order. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-serif font-bold text-stone-900 mb-8"
        >
          Shopping Cart
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <motion.div
                  key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="bg-white rounded-xl p-4 sm:p-6 flex gap-4 sm:gap-6 border border-stone-100"
                >
                  {/* Image */}
                  <div className="relative w-24 h-32 sm:w-28 sm:h-36 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                    <Image
                      src={item.product.images[0]}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="112px"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.product.id}`}
                      className="text-sm sm:text-base font-medium text-stone-900 hover:text-amber-700 transition-colors line-clamp-2"
                    >
                      {item.product.name}
                    </Link>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500">
                      <span>Size: {item.selectedSize}</span>
                      <span>Color: {item.selectedColor}</span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      {/* Quantity */}
                      <div className="flex items-center border border-stone-200 rounded-lg">
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity - 1
                            )
                          }
                          className="p-2 text-stone-500 hover:text-stone-900 transition-colors"
                          aria-label="Decrease"
                        >
                          <FiMinus size={14} />
                        </button>
                        <span className="px-3 text-sm font-medium text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity + 1
                            )
                          }
                          className="p-2 text-stone-500 hover:text-stone-900 transition-colors"
                          aria-label="Increase"
                        >
                          <FiPlus size={14} />
                        </button>
                      </div>

                      {/* Price */}
                      <span className="text-sm font-bold text-stone-900">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="mt-3 inline-flex items-center gap-1 text-xs text-stone-400 hover:text-red-500 transition-colors"
                    >
                      <FiTrash2 size={12} />
                      Remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <button
              onClick={clearCart}
              className="text-sm text-stone-400 hover:text-red-500 transition-colors"
            >
              Clear Cart
            </button>
          </div>

          {/* Order Summary */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl p-6 border border-stone-100 sticky top-24"
            >
              <h2 className="text-lg font-semibold text-stone-900 mb-6">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>Rs. {totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span>
                    {shipping === 0 ? (
                      <span className="text-green-600 font-medium">Free</span>
                    ) : (
                      `Rs. ${shipping.toLocaleString()}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Tax</span>
                  <span>Rs. {tax.toLocaleString()}</span>
                </div>
                <div className="pt-3 border-t border-stone-100 flex justify-between font-bold text-stone-900 text-base">
                  <span>Total</span>
                  <span>Rs. {orderTotal.toLocaleString()}</span>
                </div>
              </div>

              {shipping === 0 && (
                <p className="mt-3 text-xs text-green-600 font-medium">
                  You qualified for free shipping!
                </p>
              )}

              {/* Checkout Form Toggle */}
              {!showCheckout ? (
                <button
                  onClick={() => setShowCheckout(true)}
                  className="mt-6 w-full bg-green-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <FaWhatsapp size={18} />
                  Order via WhatsApp
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-6 space-y-3"
                >
                  <h3 className="text-sm font-semibold text-stone-900">
                    Your Details
                  </h3>

                  <div className="relative">
                    <FiUser
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={customer.name}
                      onChange={(e) =>
                        setCustomer({ ...customer, name: e.target.value })
                      }
                      className="w-full pl-9 pr-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
                    />
                  </div>

                  <div className="relative">
                    <FiPhone
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number *"
                      value={customer.phone}
                      onChange={(e) =>
                        setCustomer({ ...customer, phone: e.target.value })
                      }
                      className="w-full pl-9 pr-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
                    />
                  </div>

                  <div className="relative">
                    <FiMail
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                      type="email"
                      placeholder="Email (optional)"
                      value={customer.email}
                      onChange={(e) =>
                        setCustomer({ ...customer, email: e.target.value })
                      }
                      className="w-full pl-9 pr-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
                    />
                  </div>

                  <div className="relative">
                    <FiMapPin
                      size={14}
                      className="absolute left-3 top-3 text-stone-400"
                    />
                    <textarea
                      placeholder="Delivery Address"
                      value={customer.address}
                      onChange={(e) =>
                        setCustomer({ ...customer, address: e.target.value })
                      }
                      rows={2}
                      className="w-full pl-9 pr-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600 resize-none"
                    />
                  </div>

                  <button
                    onClick={handleCheckout}
                    disabled={sending}
                    className="w-full bg-green-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <FaWhatsapp size={18} />
                    {sending ? "Placing Order..." : "Send Order via WhatsApp"}
                  </button>

                  <button
                    onClick={() => setShowCheckout(false)}
                    className="w-full text-sm text-stone-400 hover:text-stone-600 transition-colors"
                  >
                    Cancel
                  </button>
                </motion.div>
              )}

              <Link
                href="/products"
                className="mt-3 w-full inline-flex items-center justify-center gap-2 text-sm text-stone-500 hover:text-amber-700 transition-colors"
              >
                Continue Shopping
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
