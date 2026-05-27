import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../lib/api";
import ProductCard from "../components/ProductCard";

const categories = [
  { id: "", label: "All" },
  { id: "onesies", label: "Onesies" },
  { id: "sets", label: "Sets" },
  { id: "rompers", label: "Rompers" },
  { id: "bundles", label: "Bundles" },
];

const colors = [
  { id: "", label: "All Colors" },
  { id: "pink", label: "Pink" },
  { id: "seafoam", label: "Seafoam" },
  { id: "cream", label: "Cream" },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const category = params.get("category") || "";
  const color = params.get("color") || "";
  const q = params.get("q") || "";

  useEffect(() => {
    setLoading(true);
    const p = {};
    if (category) p.category = category;
    if (color) p.color = color;
    if (q) p.q = q;
    api.get("/products", { params: p })
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false));
  }, [category, color, q]);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next);
  };

  return (
    <div className="px-6 md:px-12 lg:px-24 py-16" data-testid="shop-page">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
          <div className="overline text-[#93CEBF] mb-4">Premium Essentials · 0–5 yrs</div>
          <h1 className="font-display text-5xl sm:text-6xl font-light tracking-tight">The Collection</h1>
          <p className="mt-4 text-[#555] max-w-xl">Ultra-soft organic cotton essentials in our signature pink and seafoam palette.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
          <aside className="lg:w-60 shrink-0">
            <div className="overline text-[#111] mb-5">Category</div>
            <ul className="space-y-3">
              {categories.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setParam("category", c.id)}
                    data-testid={`filter-category-${c.id || "all"}`}
                    className={`text-sm transition-colors ${category === c.id ? "text-[#F27D97] font-medium" : "text-[#555] hover:text-[#111]"}`}
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
            <div className="overline text-[#111] mt-10 mb-5">Color</div>
            <ul className="space-y-3">
              {colors.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setParam("color", c.id)}
                    data-testid={`filter-color-${c.id || "all"}`}
                    className={`text-sm transition-colors ${color === c.id ? "text-[#F27D97] font-medium" : "text-[#555] hover:text-[#111]"}`}
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
            <div className="overline text-[#111] mt-10 mb-5">Search</div>
            <input
              type="text" value={q} onChange={(e) => setParam("q", e.target.value)}
              placeholder="Search..."
              data-testid="shop-search-input"
              className="w-full border border-[#EAEAEA] rounded-full px-4 py-2 text-sm focus:outline-none focus:border-[#93CEBF]"
            />
          </aside>

          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10">
                {Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-[4/5] bg-[#F9F9F9] rounded-2xl animate-pulse" />)}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24 text-[#555]" data-testid="shop-empty">No products found. Try a different filter.</div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10" data-testid="shop-product-grid">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
