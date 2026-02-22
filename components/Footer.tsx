import Link from "next/link";
import {
  FiInstagram,
  FiTwitter,
  FiFacebook,
  FiMail,
  FiPhone,
  FiMapPin,
} from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.jpg"
                alt="IB Modest Wear"
                width={36}
                height={36}
                className="rounded-full object-cover"
              />
              <h3 className="text-2xl font-serif font-bold text-white tracking-tight">
                Modest <span className="text-amber-500">Wear</span>
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-stone-400">
              Curating elegant modest fashion for the modern woman. Quality,
              comfort, and style — all in one place.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="https://www.instagram.com/ib_modestwear_official?igsh=Z2Jzcm93OHBuN2hy&utm_source=qr" className="hover:text-amber-500 transition-colors" aria-label="Instagram" target="_blank">
                <FiInstagram size={18} />
              </a>
    
              <a href="https://www.facebook.com/share/18LH79bic9/?mibextid=wwXIfr" className="hover:text-amber-500 transition-colors" aria-label="Facebook" target="_blank">
                <FiFacebook size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              {[
                { href: "/products", label: "Shop All" },
                { href: "/products?category=hijabs", label: "Hijabs" },
                { href: "/products?category=abayas", label: "Abayas" },
                { href: "/products?category=modest-dresses", label: "Dresses" },
                { href: "/about", label: "About Us" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="hover:text-amber-500 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2 text-sm">
              {[
                "Shipping & Returns",
                "Size Guide",
                "Care Instructions",
                "FAQ",
                "Privacy Policy",
              ].map((item) => (
                <li key={item}>
                  <a href="#" className="hover:text-amber-500 transition-colors">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <FiMail size={14} className="text-amber-500" />
                <a href="mailto:hello@ibmodest.com" className="hover:text-amber-500 transition-colors">
                  modestwearbyib@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <FiPhone size={14} className="text-amber-500" />
                <span>+923118897306</span>
              </li>
              <li className="flex items-start gap-2">
                <FiMapPin size={14} className="text-amber-500 mt-0.5" />
                <span>Islamabad, Pakistan</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-stone-800 text-center text-xs text-stone-500">
          &copy; {new Date().getFullYear()} IB Modest Wear. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}
