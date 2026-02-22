import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  where,
  serverTimestamp,
  writeBatch,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { Product, Category, Order, Customer } from "./types";

// ============================================
// IMAGE UPLOAD (Cloudinary via /api/upload)
// ============================================

export async function uploadProductImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Upload failed" }));
    throw new Error(err.error || "Image upload failed");
  }

  const data = await res.json();
  return data.url;
}

export async function deleteProductImage(imageUrl: string): Promise<void> {
  try {
    await fetch(`/api/upload?url=${encodeURIComponent(imageUrl)}`, {
      method: "DELETE",
    });
  } catch {
    console.warn("Could not delete image:", imageUrl);
  }
}

// Helper: remove undefined values (Firestore rejects them)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function stripUndefined(obj: Record<string, any>): Record<string, any> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  );
}

// ============================================
// PRODUCTS
// ============================================

// ============================================
// ADMIN AUTH (Firestore-based)
// ============================================

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<boolean> {
  const adminsCol = collection(db, "admins");
  const q = query(adminsCol, where("email", "==", email));
  const snap = await getDocs(q);
  if (snap.empty) return false;
  const adminDoc = snap.docs[0].data();
  return adminDoc.password === password;
}

export async function createAdminAccount(
  email: string,
  password: string
): Promise<void> {
  const adminsCol = collection(db, "admins");
  // Check if admin already exists
  const q = query(adminsCol, where("email", "==", email));
  const snap = await getDocs(q);
  if (!snap.empty) return; // already exists
  await addDoc(adminsCol, { email, password, createdAt: serverTimestamp() });
}

// ============================================

const productsCol = collection(db, "products");

export async function addProduct(
  product: Omit<Product, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const docRef = await addDoc(productsCol, stripUndefined({
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));
  return docRef.id;
}

export async function updateProduct(
  id: string,
  data: Partial<Omit<Product, "id">>
): Promise<void> {
  const docRef = doc(db, "products", id);
  await updateDoc(docRef, stripUndefined({
    ...data,
    updatedAt: serverTimestamp(),
  }));
}

export async function deleteProduct(id: string): Promise<void> {
  const docRef = doc(db, "products", id);
  await deleteDoc(docRef);
}

export async function getProductById(id: string): Promise<Product | null> {
  const docRef = doc(db, "products", id);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Product;
}

export async function getAllProducts(): Promise<Product[]> {
  const q = query(productsCol, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product);
}

export function onProductsSnapshot(
  callback: (products: Product[]) => void
): () => void {
  const q = query(productsCol, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const products = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as Product
    );
    callback(products);
  });
}

// ============================================
// CATEGORIES
// ============================================

const categoriesCol = collection(db, "categories");

export async function getAllCategories(): Promise<Category[]> {
  const snap = await getDocs(categoriesCol);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Category);
}

export function onCategoriesSnapshot(
  callback: (categories: Category[]) => void
): () => void {
  return onSnapshot(categoriesCol, (snap) => {
    const categories = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as Category
    );
    callback(categories);
  });
}

export async function addCategory(
  category: Omit<Category, "id">
): Promise<string> {
  const docRef = await addDoc(categoriesCol, category);
  return docRef.id;
}

export async function updateCategory(
  id: string,
  data: Partial<Omit<Category, "id">>
): Promise<void> {
  const docRef = doc(db, "categories", id);
  await updateDoc(docRef, stripUndefined(data));
}

export async function deleteCategory(id: string): Promise<void> {
  const docRef = doc(db, "categories", id);
  await deleteDoc(docRef);
}

// ============================================
// ORDERS
// ============================================

const ordersCol = collection(db, "orders");

export async function createOrder(
  order: Omit<Order, "id" | "createdAt">
): Promise<string> {
  const docRef = await addDoc(ordersCol, {
    ...order,
    createdAt: serverTimestamp(),
  });

  // Also create/update customer record
  await createOrUpdateCustomer({
    name: order.customerName,
    email: order.customerEmail,
    phone: order.customerPhone,
    orderTotal: order.total,
  });

  return docRef.id;
}

export async function updateOrderStatus(
  orderId: string,
  status: Order["status"]
): Promise<void> {
  const docRef = doc(db, "orders", orderId);
  await updateDoc(docRef, { status });
}

export async function updateOrderPaymentStatus(
  orderId: string,
  paymentStatus: Order["paymentStatus"]
): Promise<void> {
  const docRef = doc(db, "orders", orderId);
  await updateDoc(docRef, { paymentStatus });
}

export async function deleteOrder(orderId: string): Promise<void> {
  const docRef = doc(db, "orders", orderId);
  await deleteDoc(docRef);
}

export function onOrdersSnapshot(
  callback: (orders: Order[]) => void
): () => void {
  const q = query(ordersCol, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const orders = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt:
          data.createdAt instanceof Timestamp
            ? data.createdAt.toDate().toISOString()
            : data.createdAt || new Date().toISOString(),
      } as Order;
    });
    callback(orders);
  });
}

export async function getAllOrders(): Promise<Order[]> {
  const q = query(ordersCol, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      createdAt:
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : data.createdAt || new Date().toISOString(),
    } as Order;
  });
}

// ============================================
// CUSTOMERS
// ============================================

const customersCol = collection(db, "customers");

export async function createOrUpdateCustomer(info: {
  name: string;
  email: string;
  phone: string;
  orderTotal: number;
}): Promise<void> {
  // Check if customer exists by phone
  const q = query(customersCol, where("phone", "==", info.phone));
  const snap = await getDocs(q);

  if (snap.empty) {
    // Create new customer
    await addDoc(customersCol, {
      name: info.name,
      email: info.email,
      phone: info.phone,
      totalOrders: 1,
      totalSpent: info.orderTotal,
      joinedAt: new Date().toISOString(),
    });
  } else {
    // Update existing customer
    const customerDoc = snap.docs[0];
    const existing = customerDoc.data();
    await updateDoc(customerDoc.ref, {
      name: info.name,
      email: info.email,
      totalOrders: (existing.totalOrders || 0) + 1,
      totalSpent: (existing.totalSpent || 0) + info.orderTotal,
    });
  }
}

export function onCustomersSnapshot(
  callback: (customers: Customer[]) => void
): () => void {
  return onSnapshot(customersCol, (snap) => {
    const customers = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as Customer
    );
    callback(customers);
  });
}

export async function getAllCustomers(): Promise<Customer[]> {
  const snap = await getDocs(customersCol);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Customer);
}

export async function deleteCustomer(customerId: string): Promise<void> {
  const docRef = doc(db, "customers", customerId);
  await deleteDoc(docRef);
}

// ============================================
// SETTINGS
// ============================================

const settingsDocRef = doc(db, "settings", "store");

export interface StoreSettings {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  currency: string;
  taxRate: string;
  freeShippingThreshold: string;
  shippingFee: string;
  whatsappNumber: string;
}

export const defaultSettings: StoreSettings = {
  storeName: "IB Modest Wear",
  storeEmail: "hello@ibmodest.com",
  storePhone: "+92 300 000 0000",
  storeAddress: "Karachi, Pakistan",
  currency: "PKR",
  taxRate: "0",
  freeShippingThreshold: "5000",
  shippingFee: "250",
  whatsappNumber: "+923000000000",
};

export async function getStoreSettings(): Promise<StoreSettings> {
  const snap = await getDoc(settingsDocRef);
  if (!snap.exists()) return defaultSettings;
  return { ...defaultSettings, ...snap.data() } as StoreSettings;
}

export async function updateStoreSettings(
  settings: Partial<StoreSettings>
): Promise<void> {
  const { setDoc } = await import("firebase/firestore");
  await setDoc(settingsDocRef, settings, { merge: true });
}

export function onSettingsSnapshot(
  callback: (settings: StoreSettings) => void
): () => void {
  return onSnapshot(settingsDocRef, (snap) => {
    if (!snap.exists()) {
      callback(defaultSettings);
      return;
    }
    callback({ ...defaultSettings, ...snap.data() } as StoreSettings);
  });
}

// ============================================
// SEED DATA
// ============================================

export async function seedDatabase(
  productsData: Omit<Product, "id">[],
  categoriesData: Omit<Category, "id">[]
): Promise<void> {
  const batch = writeBatch(db);

  // Seed categories
  for (const cat of categoriesData) {
    const ref = doc(categoriesCol);
    batch.set(ref, cat);
  }

  // Commit categories first
  await batch.commit();

  // Seed products in a separate batch
  const productBatch = writeBatch(db);
  for (const product of productsData) {
    const ref = doc(productsCol);
    productBatch.set(ref, {
      ...product,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  await productBatch.commit();

  // Seed default settings
  const { setDoc } = await import("firebase/firestore");
  await setDoc(settingsDocRef, defaultSettings, { merge: true });
}
