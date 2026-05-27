import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { formatApiError, BRAND } from "../lib/brand";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await register(form);
      toast.success("Welcome to ShreeHub");
      navigate("/account");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Registration failed");
    } finally { setBusy(false); }
  };

  return (
    <div className="px-6 lg:px-24 py-16 lg:py-24 flex justify-center" data-testid="register-page">
      <div className="w-full max-w-md">
        <img src={BRAND.logo} alt="ShreeHub" className="h-16 w-auto mx-auto mb-10" />
        <h1 className="font-display text-4xl font-light text-center">Create an account</h1>
        <p className="text-center text-[#555] mt-2 text-sm">Join the ShreeHub family.</p>
        <form onSubmit={submit} className="mt-10 space-y-5">
          {[
            ["name", "Full name", "text"], ["email", "Email", "email"],
            ["phone", "Phone (optional)", "tel"], ["password", "Password (min 6)", "password"],
          ].map(([k, label, type]) => (
            <div key={k}>
              <label className="block text-xs text-[#555] mb-1.5">{label}</label>
              <input
                type={type} required={k !== "phone"} value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                data-testid={`register-${k}`}
                className="w-full border border-[#EAEAEA] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#93CEBF]"
              />
            </div>
          ))}
          <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60" data-testid="register-submit">{busy ? "Creating..." : "Create Account"}</button>
        </form>
        <p className="text-center text-sm text-[#555] mt-6">Already have one? <Link to="/login" className="text-[#F27D97] hover:underline" data-testid="login-link">Sign in</Link></p>
      </div>
    </div>
  );
}
