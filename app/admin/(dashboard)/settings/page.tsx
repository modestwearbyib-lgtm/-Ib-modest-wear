"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiSave, FiLoader } from "react-icons/fi";
import {
  getStoreSettings,
  updateStoreSettings,
  StoreSettings,
  defaultSettings,
  seedDatabase,
  createAdminAccount,
} from "@/lib/firebase-service";
import { products as seedProducts, categories as seedCategories } from "@/lib/data";
import toast from "react-hot-toast";

export default function AdminSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);

  useEffect(() => {
    getStoreSettings().then((s) => {
      setSettings(s);
      setLoading(false);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateStoreSettings(settings);
      toast.success("Settings saved successfully!");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const productsWithoutId = seedProducts.map(({ id, ...rest }) => rest);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const categoriesWithoutId = seedCategories.map(({ id, ...rest }) => rest);
      await seedDatabase(productsWithoutId, categoriesWithoutId);
      // Create default admin account
      await createAdminAccount("admin@ibmodest.com", "admin123");
      toast.success("Sample data & admin account seeded successfully!");
    } catch {
      toast.error("Failed to seed data");
    } finally {
      setSeeding(false);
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
    <div className="max-w-2xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-serif font-bold text-stone-900">
          Settings
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Manage your store configuration
        </p>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSave}
        className="space-y-6"
      >
        {/* Store Info */}
        <div className="bg-white rounded-xl p-6 border border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            Store Information
          </h2>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Store Name
            </label>
            <input
              type="text"
              value={settings.storeName}
              onChange={(e) =>
                setSettings({ ...settings, storeName: e.target.value })
              }
              className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={settings.storeEmail}
              onChange={(e) =>
                setSettings({ ...settings, storeEmail: e.target.value })
              }
              className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Phone
            </label>
            <input
              type="text"
              value={settings.storePhone}
              onChange={(e) =>
                setSettings({ ...settings, storePhone: e.target.value })
              }
              className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Address
            </label>
            <input
              type="text"
              value={settings.storeAddress}
              onChange={(e) =>
                setSettings({ ...settings, storeAddress: e.target.value })
              }
              className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
          </div>
        </div>

        {/* Pricing & Shipping */}
        <div className="bg-white rounded-xl p-6 border border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            Pricing & Shipping
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Currency
              </label>
              <select
                value={settings.currency}
                onChange={(e) =>
                  setSettings({ ...settings, currency: e.target.value })
                }
                className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
              >
                <option value="PKR">PKR (Rs.)</option>
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Tax Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={settings.taxRate}
                onChange={(e) =>
                  setSettings({ ...settings, taxRate: e.target.value })
                }
                className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Shipping Fee (Rs.)
              </label>
              <input
                type="number"
                step="0.01"
                value={settings.shippingFee}
                onChange={(e) =>
                  setSettings({ ...settings, shippingFee: e.target.value })
                }
                className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Free Shipping Above (Rs.)
              </label>
              <input
                type="number"
                step="1"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    freeShippingThreshold: e.target.value,
                  })
                }
                className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp */}
        <div className="bg-white rounded-xl p-6 border border-stone-200 space-y-4">
          <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
            WhatsApp Integration
          </h2>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              WhatsApp Number (with country code)
            </label>
            <input
              type="text"
              value={settings.whatsappNumber}
              onChange={(e) =>
                setSettings({ ...settings, whatsappNumber: e.target.value })
              }
              placeholder="+92 300 000 0000"
              className="w-full px-4 py-2.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-amber-600"
            />
            <p className="text-xs text-stone-400 mt-1">
              Orders from customers will be sent to this WhatsApp number.
            </p>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-amber-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-amber-800 transition-colors disabled:opacity-50"
        >
          <FiSave size={16} />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </motion.form>

      {/* Seed Data Section */}
      <div className="mt-8 bg-stone-50 rounded-xl p-6 border border-stone-200">
        <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider mb-2">
          Database Seed
        </h2>
        <p className="text-xs text-stone-500 mb-4">
          Populate your Firebase database with sample products, categories, and a default admin account (admin@ibmodest.com / admin123). Only use this once when setting up the store for the first time.
        </p>
        <button
          onClick={handleSeedData}
          disabled={seeding}
          className="inline-flex items-center gap-2 bg-stone-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-stone-800 transition-colors disabled:opacity-50"
        >
          {seeding ? (
            <>
              <FiLoader size={14} className="animate-spin" />
              Seeding...
            </>
          ) : (
            "Seed Sample Data"
          )}
        </button>
      </div>
    </div>
  );
}
