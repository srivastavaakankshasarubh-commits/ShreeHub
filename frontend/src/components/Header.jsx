import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, User, Menu, X, Heart } from "lucide-react";
import { useState } from "react";
import { BRAND } from "../lib/brand";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const navLinks = [
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "Our Story" },
  { to: "/size-guide", label: "Size Guide" },
  { to: "/contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-[#EAEAEA]" data-testid="site-header">
      <div className="max-w-7xl mx-auto px-6 md:px-8 lg:px-12 py-4 flex items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-3 shrink-0" data-testid="brand-logo-link">
          <img src={BRAND.logo} alt="ShreeHub" className="h-12 md:h-14 w-auto" />
        </Link>

        <nav className="hidden lg:flex items-center gap-10">
          {navLinks.map((l) => (
            <NavLink
              key={l.to} to={l.to}
              data-testid={`nav-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={({ isActive }) =>
                `text-sm tracking-wide transition-colors ${isActive ? "text-[#F27D97]" : "text-[#111] hover:text-[#F27D97]"}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 md:gap-5">
          {user && user.role === "admin" && (
            <Link to="/admin" className="hidden md:block text-xs uppercase tracking-[0.2em] text-[#93CEBF] hover:text-[#7BBBAA]" data-testid="admin-link">
              Admin
            </Link>
          )}
          <button
            onClick={() => navigate(user ? "/account" : "/login")}
            className="p-2 rounded-full hover:bg-[#F9F9F9] transition-colors"
            data-testid="account-button"
            aria-label="Account"
          >
            <User strokeWidth={1.5} className="w-5 h-5 text-[#111]" />
          </button>
          <Link to="/cart" className="relative p-2 rounded-full hover:bg-[#F9F9F9] transition-colors" data-testid="cart-button" aria-label="Cart">
            <ShoppingBag strokeWidth={1.5} className="w-5 h-5 text-[#111]" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-[#F27D97] text-white text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center" data-testid="cart-count">
                {count}
              </span>
            )}
          </Link>
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden p-2 rounded-full hover:bg-[#F9F9F9]"
            data-testid="mobile-menu-toggle"
            aria-label="Menu"
          >
            {open ? <X strokeWidth={1.5} className="w-5 h-5" /> : <Menu strokeWidth={1.5} className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#EAEAEA] bg-white" data-testid="mobile-menu">
          <div className="px-6 py-6 flex flex-col gap-5">
            {navLinks.map((l) => (
              <NavLink
                key={l.to} to={l.to} onClick={() => setOpen(false)}
                data-testid={`mobile-nav-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
                className={({ isActive }) => `text-base font-light ${isActive ? "text-[#F27D97]" : "text-[#111]"}`}
              >
                {l.label}
              </NavLink>
            ))}
            {user && user.role === "admin" && (
              <Link to="/admin" onClick={() => setOpen(false)} className="text-base text-[#93CEBF]" data-testid="mobile-admin-link">Admin Dashboard</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
