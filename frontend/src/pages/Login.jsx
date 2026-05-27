import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { formatApiError, BRAND } from "../lib/brand";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") || "/account";
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(form.email, form.password);
      toast.success(`Welcome back, ${u.name}`);
      navigate(u.role === "admin" ? "/admin" : next);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Login failed");
    } finally { setBusy(false); }
  };

  return (
    <div className="px-6 lg:px-24 py-16 lg:py-24 flex justify-center" data-testid="login-page">
      <div className="w-full max-w-md">
        <img src={BRAND.logo} alt="ShreeHub" className="h-16 w-auto mx-auto mb-10" />
        <h1 className="font-display text-4xl font-light text-center">Welcome back</h1>
        <p className="text-center text-[#555] mt-2 text-sm">Sign in to access your bag and orders.</p>
        <form onSubmit={submit} className="mt-10 space-y-5">
          <div>
            <label className="block text-xs text-[#555] mb-1.5">Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="login-email" className="w-full border border-[#EAEAEA] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#93CEBF]" />
          </div>
          <div>
            <label className="block text-xs text-[#555] mb-1.5">Password</label>
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} data-testid="login-password" className="w-full border border-[#EAEAEA] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#93CEBF]" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60" data-testid="login-submit">{busy ? "Signing in..." : "Sign In"}</button>
        </form>
        <p className="text-center text-sm text-[#555] mt-6">New here? <Link to="/register" className="text-[#F27D97] hover:underline" data-testid="register-link">Create an account</Link></p>
      </div>
    </div>
  );
}
