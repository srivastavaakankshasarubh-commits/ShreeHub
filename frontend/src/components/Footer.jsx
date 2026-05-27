import { Link } from "react-router-dom";
import { Instagram, Facebook, Mail, MessageCircle } from "lucide-react";
import { BRAND } from "../lib/brand";

export default function Footer() {
  return (
    <footer className="border-t border-[#EAEAEA] bg-white mt-24" data-testid="site-footer">
      <div className="max-w-7xl mx-auto px-6 md:px-8 lg:px-12 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-4">
          <img src={BRAND.logo} alt="ShreeHub" className="h-14 w-auto" />
          <p className="mt-6 text-sm text-[#555] max-w-xs leading-relaxed">
            {BRAND.tagline}. Premium organic essentials curated for ages 0–5 years.
          </p>
        </div>

        <div className="md:col-span-2">
          <div className="overline text-[#93CEBF] mb-5">Shop</div>
          <ul className="space-y-3 text-sm text-[#111]">
            <li><Link to="/shop" className="hover:text-[#F27D97] transition-colors">Shop All</Link></li>
            <li><Link to="/shop?category=onesies" className="hover:text-[#F27D97] transition-colors">Onesies</Link></li>
            <li><Link to="/shop?category=sets" className="hover:text-[#F27D97] transition-colors">Sets</Link></li>
            <li><Link to="/shop?category=rompers" className="hover:text-[#F27D97] transition-colors">Rompers</Link></li>
            <li><Link to="/shop?category=bundles" className="hover:text-[#F27D97] transition-colors">Gift Bundles</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <div className="overline text-[#93CEBF] mb-5">Care</div>
          <ul className="space-y-3 text-sm text-[#111]">
            <li><Link to="/about" className="hover:text-[#F27D97] transition-colors">Our Story</Link></li>
            <li><Link to="/size-guide" className="hover:text-[#F27D97] transition-colors">Size Guide</Link></li>
            <li><Link to="/contact" className="hover:text-[#F27D97] transition-colors">Contact Us</Link></li>
            <li><Link to="/contact" className="hover:text-[#F27D97] transition-colors">Care Instructions</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <div className="overline text-[#93CEBF] mb-5">Concierge</div>
          <div className="text-sm text-[#111] space-y-3">
            <div className="flex items-center gap-3"><Mail strokeWidth={1.5} className="w-4 h-4 text-[#F27D97]" /> {BRAND.email}</div>
            <div className="flex items-center gap-3"><MessageCircle strokeWidth={1.5} className="w-4 h-4 text-[#F27D97]" /> +91 8796585614</div>
          </div>
          <div className="flex items-center gap-4 mt-6">
            <a href="https://instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="p-2 rounded-full border border-[#EAEAEA] hover:border-[#F27D97] transition-colors" data-testid="footer-instagram">
              <Instagram strokeWidth={1.5} className="w-4 h-4" />
            </a>
            <a href="https://facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" className="p-2 rounded-full border border-[#EAEAEA] hover:border-[#F27D97] transition-colors" data-testid="footer-facebook">
              <Facebook strokeWidth={1.5} className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#EAEAEA]">
        <div className="max-w-7xl mx-auto px-6 md:px-8 lg:px-12 py-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-[#555]">
          <p>© 2026 ShreeHub. All Rights Reserved.</p>
          <p className="tracking-[0.2em] uppercase">Smart styles for tiny trendsetters</p>
        </div>
      </div>
    </footer>
  );
}
