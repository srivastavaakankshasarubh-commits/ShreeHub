import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ShoppingBag, Heart, MessageCircle, ChevronLeft, Leaf, Truck, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import api from "../lib/api";
import { BRAND, inr, resolveImage } from "../lib/brand";
import { useCart } from "../context/CartContext";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [size, setSize] = useState("");
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${id}`)
      .then((r) => { setProduct(r.data); setSize(r.data.sizes?.[0] || ""); })
      .catch(() => toast.error("Product not found"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="px-6 lg:px-24 py-16 max-w-7xl mx-auto"><div className="animate-pulse h-[60vh] bg-[#F9F9F9] rounded-2xl" /></div>;
  if (!product) return null;

  const handleAdd = () => {
    if (!size && product.sizes?.length) { toast.error("Please select a size"); return; }
    addItem(product, size || "OS", 1);
    toast.success(`Added to cart`);
  };

  const handleBuyNow = () => {
    if (!size && product.sizes?.length) { toast.error("Please select a size"); return; }
    addItem(product, size || "OS", 1);
    navigate("/checkout");
  };

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(`Hi ShreeHub! I'd like to enquire about: ${product.name} (Size: ${size || "—"}) — ${window.location.href}`);
    window.open(`https://wa.me/${BRAND.whatsapp}?text=${msg}`, "_blank");
  };

  return (
    <div className="px-6 md:px-12 lg:px-24 py-12 lg:py-16" data-testid="product-detail-page">
      <div className="max-w-7xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-[#555] hover:text-[#111] mb-8" data-testid="back-button">
          <ChevronLeft strokeWidth={1.5} className="w-4 h-4" /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden bg-[#F9F9F9] aspect-[4/5]" data-testid="product-main-image">
              <img src={resolveImage(product.images?.[activeImg] || product.images?.[0])} alt={product.name} className="w-full h-full object-cover" />
            </div>
            {product.images?.length > 1 && (
              <div className="grid grid-cols-5 gap-3 mt-4">
                {product.images.map((src, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} className={`aspect-square rounded-lg overflow-hidden bg-[#F9F9F9] ${activeImg === i ? "ring-2 ring-[#F27D97]" : ""}`} data-testid={`thumb-${i}`}>
                    <img src={resolveImage(src)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="overline text-[#93CEBF] mb-3">{product.category} · {product.age_range}</div>
            <h1 className="font-display text-4xl sm:text-5xl font-light leading-tight">{product.name}</h1>
            <div className="mt-6 flex items-baseline gap-4">
              <span className="text-2xl font-medium">{inr(product.price)}</span>
              {product.compare_price && product.compare_price > product.price && (
                <span className="text-[#999] line-through">{inr(product.compare_price)}</span>
              )}
            </div>

            <div className="divider-thin my-8" />

            <p className="text-[#555] leading-relaxed">{product.description}</p>

            {product.sizes?.length > 0 && (
              <div className="mt-10">
                <div className="overline text-[#111] mb-4">Size</div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s} onClick={() => setSize(s)}
                      data-testid={`size-${s}`}
                      className={`px-4 py-2.5 text-sm rounded-full border transition-all ${size === s ? "border-[#111] bg-[#111] text-white" : "border-[#EAEAEA] text-[#111] hover:border-[#111]"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <button onClick={handleAdd} className="btn-primary flex-1 justify-center" data-testid="add-to-cart-button">
                <ShoppingBag strokeWidth={1.5} className="w-4 h-4" />
                Add to Cart
                <Heart strokeWidth={1.5} className="w-4 h-4 text-white fill-white" />
              </button>
              <button onClick={handleBuyNow} className="btn-pink flex-1" data-testid="buy-now-button">Buy Now</button>
            </div>

            <button onClick={handleWhatsApp} className="mt-3 w-full border border-[#93CEBF] text-[#111] rounded-full py-4 text-sm font-medium hover:bg-[#93CEBF] hover:text-white transition-all flex items-center justify-center gap-2" data-testid="whatsapp-button">
              <MessageCircle strokeWidth={1.5} className="w-4 h-4" />
              Enquire on WhatsApp
            </button>

            <div className="divider-thin my-10" />

            <ul className="space-y-4 text-sm text-[#111]">
              <li className="flex gap-3"><Leaf strokeWidth={1.5} className="w-4 h-4 text-[#F27D97] mt-0.5 shrink-0" /> 100% organic cotton · hypoallergenic</li>
              <li className="flex gap-3"><Truck strokeWidth={1.5} className="w-4 h-4 text-[#F27D97] mt-0.5 shrink-0" /> Complimentary express shipping</li>
              <li className="flex gap-3"><RotateCcw strokeWidth={1.5} className="w-4 h-4 text-[#F27D97] mt-0.5 shrink-0" /> Hassle-free 7-day returns & exchange</li>
            </ul>

            <div className="mt-8 text-xs text-[#555]">
              Need help? <Link to="/size-guide" className="text-[#F27D97] hover:underline">Size Guide</Link> · <Link to="/contact" className="text-[#F27D97] hover:underline">Contact us</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
