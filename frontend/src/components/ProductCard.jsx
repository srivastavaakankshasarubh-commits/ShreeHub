import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { inr, resolveImage } from "../lib/brand";

export default function ProductCard({ product }) {
  const img = resolveImage(product.images?.[0]);
  return (
    <Link to={`/product/${product.id}`} className="group block" data-testid={`product-card-${product.id}`}>
      <div className="product-img-wrap aspect-[4/5] relative">
        {img ? (
          <img src={img} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full bg-[#F9F9F9]" />
        )}
        {product.compare_price && product.compare_price > product.price && (
          <div className="absolute top-4 left-4 bg-[#F27D97] text-white text-[10px] font-semibold tracking-[0.18em] uppercase px-3 py-1.5 rounded-full">
            Sale
          </div>
        )}
        {product.featured && !product.compare_price && (
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur text-[#111] text-[10px] font-semibold tracking-[0.18em] uppercase px-3 py-1.5 rounded-full">
            New
          </div>
        )}
      </div>
      <div className="mt-5 px-1">
        <div className="overline text-[#93CEBF]">{product.category}</div>
        <h3 className="font-display text-lg font-normal text-[#111] mt-2 group-hover:text-[#F27D97] transition-colors">
          {product.name}
        </h3>
        <div className="mt-2 flex items-baseline gap-3">
          <span className="text-sm text-[#111] font-medium">{inr(product.price)}</span>
          {product.compare_price && product.compare_price > product.price && (
            <span className="text-xs text-[#999] line-through">{inr(product.compare_price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
