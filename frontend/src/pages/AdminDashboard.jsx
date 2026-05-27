import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Trash2, Plus, Upload, X } from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { inr, resolveImage, formatApiError } from "../lib/brand";

const blankProduct = {
  name: "", description: "", price: 0, compare_price: null, category: "onesies",
  color: "pink", sizes: ["0-3M", "3-6M", "6-12M"], stock: 0, images: [],
  age_range: "0-2 years", featured: false, is_active: true,
};

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (!loading) {
      if (user === false) navigate("/login");
      else if (user && user.role !== "admin") navigate("/");
    }
  }, [loading, user, navigate]);

  const loadProducts = () => api.get("/products", { params: { limit: 200 } }).then((r) => setProducts(r.data));
  const loadOrders = () => api.get("/orders").then((r) => setOrders(r.data));

  useEffect(() => {
    if (user?.role === "admin") {
      loadProducts(); loadOrders();
    }
  }, [user]);

  if (!user || user.role !== "admin") return <div className="px-6 py-24 text-center text-[#555]">Loading...</div>;

  const saveProduct = async () => {
    try {
      if (editing.id) {
        await api.put(`/products/${editing.id}`, editing);
        toast.success("Updated");
      } else {
        await api.post("/products", editing);
        toast.success("Created");
      }
      setEditing(null);
      loadProducts();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail) || "Save failed");
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Deleted");
      loadProducts();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail));
    }
  };

  const uploadImage = async (file) => {
    const fd = new FormData();
    fd.append("file", file);
    const { data } = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
    return data.url;
  };

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success("Status updated");
      loadOrders();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail));
    }
  };

  return (
    <div className="px-6 md:px-12 lg:px-24 py-12" data-testid="admin-page">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
          <h1 className="font-display text-4xl font-light">Admin Dashboard</h1>
          <div className="flex gap-2">
            {["products", "orders"].map((t) => (
              <button key={t} onClick={() => setTab(t)} data-testid={`admin-tab-${t}`}
                className={`px-5 py-2 text-sm rounded-full ${tab === t ? "bg-[#111] text-white" : "border border-[#EAEAEA]"}`}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {tab === "products" && (
          <>
            <button onClick={() => setEditing({ ...blankProduct })} className="btn-primary mb-6" data-testid="add-product-button">
              <Plus strokeWidth={1.5} className="w-4 h-4" /> Add Product
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <div key={p.id} className="border border-[#EAEAEA] rounded-2xl p-5" data-testid={`admin-product-${p.id}`}>
                  <div className="aspect-square bg-[#F9F9F9] rounded-xl overflow-hidden mb-4">
                    {p.images?.[0] && <img src={resolveImage(p.images[0])} alt={p.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="overline text-[#93CEBF]">{p.category} · {p.color}</div>
                  <h3 className="font-display text-lg mt-1">{p.name}</h3>
                  <div className="mt-2 flex justify-between text-sm">
                    <span>{inr(p.price)}</span>
                    <span className="text-[#555]">Stock: {p.stock}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => setEditing(p)} className="text-xs px-4 py-2 border border-[#EAEAEA] rounded-full hover:border-[#111]" data-testid={`edit-${p.id}`}>Edit</button>
                    <button onClick={() => deleteProduct(p.id)} className="text-xs px-4 py-2 border border-[#EAEAEA] rounded-full hover:border-[#F27D97] hover:text-[#F27D97]" data-testid={`delete-${p.id}`}>
                      <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5 inline" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "orders" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="admin-orders-table">
              <thead>
                <tr className="border-b border-[#111] text-left">
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Update</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-[#EAEAEA]" data-testid={`admin-order-${o.id}`}>
                    <td className="py-3 pr-4">#{o.id.slice(0, 8)}</td>
                    <td className="py-3 pr-4">{o.user_email}</td>
                    <td className="py-3 pr-4">{inr(o.total)}</td>
                    <td className="py-3 pr-4">{o.payment_method}</td>
                    <td className="py-3 pr-4">{o.status}</td>
                    <td className="py-3">
                      <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} data-testid={`status-select-${o.id}`} className="border border-[#EAEAEA] rounded-full px-3 py-1 text-xs">
                        {["pending", "paid", "shipped", "delivered", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-[#555]">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {editing && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto" onClick={() => setEditing(null)}>
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full my-12" onClick={(e) => e.stopPropagation()} data-testid="product-modal">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-display text-2xl">{editing.id ? "Edit Product" : "New Product"}</h2>
                <button onClick={() => setEditing(null)} className="p-2 hover:bg-[#F9F9F9] rounded-full"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {[
                  ["name", "Name", "text"], ["description", "Description", "textarea"],
                  ["price", "Price (INR)", "number"], ["compare_price", "Compare Price (INR)", "number"],
                  ["stock", "Stock", "number"], ["age_range", "Age range", "text"],
                ].map(([k, label, type]) => (
                  <div key={k}>
                    <label className="block text-xs text-[#555] mb-1">{label}</label>
                    {type === "textarea" ? (
                      <textarea rows={3} value={editing[k] || ""} onChange={(e) => setEditing({ ...editing, [k]: e.target.value })} data-testid={`form-${k}`} className="w-full border border-[#EAEAEA] rounded-lg px-4 py-2 text-sm" />
                    ) : (
                      <input type={type} value={editing[k] ?? ""} onChange={(e) => setEditing({ ...editing, [k]: type === "number" ? parseFloat(e.target.value) || 0 : e.target.value })} data-testid={`form-${k}`} className="w-full border border-[#EAEAEA] rounded-lg px-4 py-2 text-sm" />
                    )}
                  </div>
                ))}
                <div>
                  <label className="block text-xs text-[#555] mb-1">Category</label>
                  <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} data-testid="form-category" className="w-full border border-[#EAEAEA] rounded-lg px-4 py-2 text-sm">
                    {["onesies", "sets", "rompers", "bundles", "accessories"].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#555] mb-1">Color</label>
                  <select value={editing.color} onChange={(e) => setEditing({ ...editing, color: e.target.value })} data-testid="form-color" className="w-full border border-[#EAEAEA] rounded-lg px-4 py-2 text-sm">
                    {["pink", "seafoam", "cream", "white", "blue"].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#555] mb-1">Sizes (comma separated)</label>
                  <input type="text" value={editing.sizes?.join(", ") || ""} onChange={(e) => setEditing({ ...editing, sizes: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} data-testid="form-sizes" className="w-full border border-[#EAEAEA] rounded-lg px-4 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-[#555] mb-2">Images</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {editing.images?.map((src, i) => (
                      <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden bg-[#F9F9F9]">
                        <img src={resolveImage(src)} alt="" className="w-full h-full object-cover" />
                        <button onClick={() => setEditing({ ...editing, images: editing.images.filter((_, idx) => idx !== i) })} className="absolute top-1 right-1 bg-white/90 p-0.5 rounded-full"><X className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-[#F27D97] hover:underline" data-testid="upload-image-label">
                    <Upload strokeWidth={1.5} className="w-4 h-4" />
                    <span>Upload image</span>
                    <input
                      type="file" accept="image/*" className="hidden"
                      onChange={async (e) => {
                        if (!e.target.files?.[0]) return;
                        try {
                          const url = await uploadImage(e.target.files[0]);
                          setEditing({ ...editing, images: [...(editing.images || []), url] });
                          toast.success("Uploaded");
                        } catch (err) { toast.error(formatApiError(err.response?.data?.detail) || "Upload failed"); }
                      }}
                    />
                  </label>
                </div>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} data-testid="form-featured" /> Featured
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} data-testid="form-active" /> Active
                  </label>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={saveProduct} className="btn-primary flex-1 justify-center" data-testid="save-product">Save</button>
                <button onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
