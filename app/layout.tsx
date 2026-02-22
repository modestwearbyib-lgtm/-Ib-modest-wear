import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "IB Modest Wear | Elegant Modest Fashion",
  icons: {
    icon: "/logo.jpg",
  },
  description:
    "Discover premium hijabs, abayas, and modest dresses. Curated modest fashion for the modern woman — quality, comfort, and timeless style.",
  keywords: ["modest fashion", "hijab", "abaya", "modest dresses", "Islamic fashion", "modest wear"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${playfair.variable} ${inter.variable} font-sans antialiased`}
      >
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#1c1917",
              color: "#fafaf9",
              fontSize: "14px",
              borderRadius: "12px",
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
