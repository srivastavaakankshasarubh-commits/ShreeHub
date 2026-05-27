import { Link, useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { inr, resolveImage } from "../lib/brand";

export default function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="px-6 lg:px-24 py-24 text-center" data-testid="cart-empty">
        <ShoppingBag strokeWidth={1} className="w-12 h-12 mx-auto text-[#93CEBF]" />
        <h1 className="font-display text-4xl mt-6 font-light">Your bag is empty</h1>
        <p className="mt-3 text-[#555]">Discover ultra-soft essentials for tiny trendsetters.</p>
        <Link to="/shop" className="btn-primary inline-block mt-8" data-testid="cart-empty-shop-button">Shop the Collection</Link>
      </div>
    );
  }

  return (
    <div className="px-6 md:px-12 lg:px-24 py-12 lg:py-16" data-testid="cart-page">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-display text-5xl font-light mb-12">Your Bag</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8">
            <ul className="divide-y divide-[#EAEAEA] border-y border-[#EAEAEA]">
              {items.map((it) => (
                <li key={`${it.product_id}-${it.size}`} className="py-6 flex gap-5" data-testid={`cart-item-${it.product_id}`}>
                  <div className="w-24 h-28 rounded-lg overflow-hidden bg-[#F9F9F9] shrink-0">
                    {it.image && <img src={resolveImage(it.image)} alt={it.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between gap-3">
                      <div>
                        <div className="font-display text-lg">{it.name}</div>
                        <div className="text-xs text-[#555] mt-1">Size: {it.size}</div>
                      </div>
                      <div className="text-right">{inr(it.price * it.quantity)}</div>
                    </div>
                    <div className="mt-auto flex justify-between items-center pt-4">
                      <div className="flex items-center border border-[#EAEAEA] rounded-full">
                        <button onClick={() => updateQty(it.product_id, it.size, it.quantity - 1)} className="px-3 py-2" data-testid={`decrease-${it.product_id}`}><Minus strokeWidth={1.5} className="w-3 h-3" /></button>
                        <span className="px-3 text-sm">{it.quantity}</span>
                        <button onClick={() => updateQty(it.product_id, it.size, it.quantity + 1)} className="px-3 py-2" data-testid={`increase-${it.product_id}`}><Plus strokeWidth={1.5} className="w-3 h-3" /></button>
                      </div>
                      <button onClick={() => removeItem(it.product_id, it.size)} className="text-xs text-[#555] hover:text-[#F27D97] flex items-center gap-1.5" data-testid={`remove-${it.product_id}`}>
                        <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-2xl bg-[#F9F9F9] p-8" data-testid="cart-summary">
              <div className="overline text-[#93CEBF] mb-4">Order Summary</div>
              <div className="flex justify-between text-sm py-2"><span>Subtotal</span><span data-testid="cart-subtotal">{inr(subtotal)}</span></div>
              <div className="flex justify-between text-sm py-2"><span>Shipping</span><span className="text-[#93CEBF]">Complimentary</span></div>
              <div className="divider-thin my-4" />
              <div className="flex justify-between text-lg font-display py-2"><span>Total</span><span>{inr(subtotal)}</span></div>
              <button onClick={() => navigate("/checkout")} className="btn-primary w-full justify-center mt-6" data-testid="checkout-button">Proceed to Checkout</button>
              <Link to="/shop" className="block text-center text-sm text-[#555] mt-4 hover:text-[#F27D97]">Continue Shopping</Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
