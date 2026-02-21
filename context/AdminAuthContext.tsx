"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { verifyAdminCredentials } from "@/lib/firebase-service";

interface AdminAuthContextType {
  isAuthenticated: boolean;
  adminEmail: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(
  undefined
);

const ADMIN_AUTH_KEY = "ib-admin-auth";

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(ADMIN_AUTH_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setIsAuthenticated(true);
        setAdminEmail(parsed.email);
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const valid = await verifyAdminCredentials(email, password);
      if (valid) {
        setIsAuthenticated(true);
        setAdminEmail(email);
        localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify({ email }));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setAdminEmail(null);
    localStorage.removeItem(ADMIN_AUTH_KEY);
  };

  if (!hydrated) {
    return null;
  }

  return (
    <AdminAuthContext.Provider
      value={{ isAuthenticated, adminEmail, login, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return context;
}
