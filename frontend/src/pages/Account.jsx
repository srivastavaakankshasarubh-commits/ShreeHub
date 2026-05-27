import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LogOut, Package } from "lucide-react";
import { toast } from "sonner";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { inr } from "../lib/brand";

const STATUS_COLORS = {
  pending: "#999", paid: "#93CEBF", shipped: "#F27D97", delivered: "#34C759", cancelled: "#FF3B30",
};

export default function Account() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!loading && user === false) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (user) api.get("/orders/mine").then((r) => setOrders(r.data)).catch(() => {});
  }, [user]);

  if (!user) return <div className="px-6 py-24 text-center text-[#555]">Loading...</div>;

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out");
    navigate("/");
  };

  return (
    <div className="px-6 md:px-12 lg:px-24 py-12 lg:py-16" data-testid="account-page">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-end mb-12 flex-wrap gap-4">
          <div>
            <div className="overline text-[#93CEBF] mb-3">Your Account</div>
            <h1 className="font-display text-5xl font-light">Hello, {user.name}</h1>
            <p className="text-[#555] text-sm mt-1">{user.email}</p>
          </div>
          <button onClick={handleLogout} className="btn-outline flex items-center gap-2" data-testid="logout-button">
            <LogOut strokeWidth={1.5} className="w-4 h-4" /> Sign out
          </button>
        </div>

        <section>
          <div className="overline text-[#111] mb-5">Orders</div>
          {orders.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-[#EAEAEA] rounded-2xl" data-testid="no-orders">
              <Package strokeWidth={1.25} className="w-10 h-10 mx-auto text-[#93CEBF]" />
              <p className="mt-4 text-[#555]">No orders yet.</p>
              <Link to="/shop" className="btn-primary mt-6 inline-block">Start Shopping</Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {orders.map((o) => (
                <li key={o.id} className="border border-[#EAEAEA] rounded-2xl p-6" data-testid={`order-${o.id}`}>
                  <div className="flex justify-between items-start flex-wrap gap-4">
                    <div>
                      <div className="text-xs text-[#555]">Order #{o.id.slice(0, 8)}</div>
                      <div className="font-display text-lg mt-1">{o.items.length} items · {inr(o.total)}</div>
                      <div className="text-xs text-[#555] mt-1">{new Date(o.created_at).toLocaleDateString()}</div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wide" style={{ background: `${STATUS_COLORS[o.status] || "#999"}22`, color: STATUS_COLORS[o.status] || "#999" }}>
                      {o.status}
                    </span>
                  </div>
                  <ul className="mt-4 text-sm text-[#555] space-y-1">
                    {o.items.map((it, i) => (
                      <li key={i}>{it.name} <span className="text-[#999]">({it.size}) x{it.quantity}</span></li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
