import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { MessageCircle, CreditCard, Truck } from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { BRAND, inr, formatApiError } from "../lib/brand";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const { user, loading } = useAuth();
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [method, setMethod] = useState("razorpay");
  const [submitting, setSubmitting] = useState(false);
  const [addr, setAddr] = useState({
    name: user?.name || "", phone: user?.phone || "", line1: "", line2: "",
    city: "", state: "", pincode: "", country: "India",
  });

  useEffect(() => {
    if (!loading && user === false) navigate("/login?next=/checkout");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (user && (!addr.name || !addr.phone)) setAddr((a) => ({ ...a, name: user.name, phone: user.phone || "" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="px-6 lg:px-24 py-24 text-center">
        <h1 className="font-display text-3xl font-light">Your bag is empty</h1>
        <Link to="/shop" className="btn-primary mt-6 inline-block">Continue Shopping</Link>
      </div>
    );
  }

  const validate = () => {
    for (const k of ["name", "phone", "line1", "city", "state", "pincode"]) {
      if (!addr[k]) { toast.error(`Please enter ${k}`); return false; }
    }
    return true;
  };

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({ product_id: i.product_id, size: i.size, quantity: i.quantity })),
        shipping_address: addr,
        payment_method: method,
      };
      const { data: order } = await api.post("/orders", payload);

      if (method === "razorpay") {
        const ok = await loadRazorpayScript();
        if (!ok) { toast.error("Failed to load Razorpay"); setSubmitting(false); return; }
        try {
          const { data: rp } = await api.post("/payments/razorpay/order", { amount: order.total });
          const options = {
            key: rp.key_id, amount: rp.amount, currency: rp.currency,
            name: "ShreeHub", description: `Order #${order.id.slice(0, 8)}`,
            order_id: rp.razorpay_order_id,
            prefill: { name: addr.name, email: user.email, contact: addr.phone },
            theme: { color: "#F27D97" },
            handler: async (res) => {
              try {
                await api.post("/payments/razorpay/verify", {
                  razorpay_order_id: res.razorpay_order_id,
                  razorpay_payment_id: res.razorpay_payment_id,
                  razorpay_signature: res.razorpay_signature,
                  order_id: order.id,
                });
                clear();
                toast.success("Payment successful");
                navigate(`/order/${order.id}/confirmed`);
              } catch (e) {
                toast.error(formatApiError(e.response?.data?.detail) || "Payment verification failed");
              }
            },
            modal: { ondismiss: () => setSubmitting(false) },
          };
          new window.Razorpay(options).open();
        } catch (e) {
          toast.error(formatApiError(e.response?.data?.detail) || "Razorpay not configured. Use WhatsApp option instead.");
          setSubmitting(false);
        }
      } else if (method === "whatsapp") {
        const summary = items.map((i) => `${i.name} (${i.size}) x${i.quantity}`).join(", ");
        const msg = encodeURIComponent(`Hi ShreeHub, I'd like to place an order:\nOrder #${order.id.slice(0, 8)}\nItems: ${summary}\nTotal: ${inr(order.total)}\nShipping to: ${addr.name}, ${addr.line1}, ${addr.city}, ${addr.state} - ${addr.pincode}`);
        window.open(`https://wa.me/${BRAND.whatsapp}?text=${msg}`, "_blank");
        clear();
        navigate(`/order/${order.id}/confirmed`);
      } else if (method === "cod") {
        clear();
        toast.success("Order placed — Pay on delivery");
        navigate(`/order/${order.id}/confirmed`);
      }
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || "Failed to create order");
    } finally {
      // setSubmitting handled in handlers
    }
  };

  return (
    <div className="px-6 md:px-12 lg:px-24 py-12 lg:py-16" data-testid="checkout-page">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-display text-5xl font-light mb-12">Checkout</h1>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-10">
            <section>
              <div className="overline text-[#93CEBF] mb-5">Shipping Address</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ["name", "Full name"], ["phone", "Phone"], ["line1", "Address line 1", true],
                  ["line2", "Address line 2 (optional)", true], ["city", "City"], ["state", "State"],
                  ["pincode", "Pincode"], ["country", "Country"],
                ].map(([k, label, full]) => (
                  <div key={k} className={full ? "sm:col-span-2" : ""}>
                    <label className="block text-xs text-[#555] mb-1.5">{label}</label>
                    <input
                      type="text" value={addr[k] || ""} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })}
                      data-testid={`shipping-${k}`}
                      className="w-full border border-[#EAEAEA] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#93CEBF]"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="overline text-[#93CEBF] mb-5">Payment Method</div>
              <div className="space-y-3">
                {[
                  { id: "razorpay", label: "Razorpay (Cards, UPI, NetBanking)", icon: CreditCard },
                  { id: "whatsapp", label: "Contact via WhatsApp", icon: MessageCircle },
                  { id: "cod", label: "Cash on Delivery", icon: Truck },
                ].map((m) => (
                  <button
                    key={m.id} onClick={() => setMethod(m.id)}
                    data-testid={`payment-method-${m.id}`}
                    className={`w-full flex items-center gap-4 border rounded-2xl px-5 py-4 text-left transition-all ${method === m.id ? "border-[#F27D97] bg-[#FFF6F8]" : "border-[#EAEAEA] hover:border-[#111]"}`}
                  >
                    <m.icon strokeWidth={1.5} className={`w-5 h-5 ${method === m.id ? "text-[#F27D97]" : "text-[#111]"}`} />
                    <span className="text-sm">{m.label}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-2xl bg-[#F9F9F9] p-8 sticky top-28">
              <div className="overline text-[#93CEBF] mb-4">Order Summary</div>
              <ul className="space-y-3 text-sm mb-5">
                {items.map((i) => (
                  <li key={`${i.product_id}-${i.size}`} className="flex justify-between">
                    <span className="text-[#555]">{i.name} <span className="text-[#999]">x{i.quantity}</span></span>
                    <span>{inr(i.price * i.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="divider-thin my-4" />
              <div className="flex justify-between text-sm py-1"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
              <div className="flex justify-between text-sm py-1"><span>Shipping</span><span className="text-[#93CEBF]">Complimentary</span></div>
              <div className="flex justify-between text-lg font-display pt-3"><span>Total</span><span data-testid="checkout-total">{inr(subtotal)}</span></div>
              <button onClick={submit} disabled={submitting} className="btn-primary w-full justify-center mt-6 disabled:opacity-60" data-testid="place-order-button">
                {submitting ? "Processing..." : "Place Order"}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
