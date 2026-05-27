import { useState } from "react";
import { toast } from "sonner";
import { Mail, MessageCircle, MapPin, Instagram, Facebook } from "lucide-react";
import api from "../lib/api";
import { BRAND, formatApiError } from "../lib/brand";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "General Inquiry", message: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/contact", form);
      toast.success("Thank you — we'll respond within 24 hours");
      setForm({ name: "", email: "", subject: "General Inquiry", message: "" });
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Failed to send");
    } finally { setBusy(false); }
  };

  return (
    <div className="px-6 md:px-12 lg:px-24 py-16 lg:py-24" data-testid="contact-page">
      <div className="max-w-6xl mx-auto">
        <div className="overline text-[#93CEBF] mb-5">Concierge</div>
        <h1 className="font-display text-5xl sm:text-6xl font-light leading-tight">Let's connect.</h1>
        <p className="mt-6 text-[#555] max-w-2xl leading-relaxed">
          Your questions, feedback, and stories mean the world to us. Whether you need assistance choosing the right size, tracking an order, or choosing a gift, our dedicated concierge team is here to help.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 mt-16">
          <div className="lg:col-span-5 space-y-8">
            <div className="flex gap-4">
              <Mail strokeWidth={1.5} className="w-5 h-5 text-[#F27D97] shrink-0 mt-1" />
              <div>
                <div className="overline text-[#111]">Email Support</div>
                <a href={`mailto:${BRAND.email}`} className="block mt-1 text-[#111] hover:text-[#F27D97]">{BRAND.email}</a>
                <div className="text-xs text-[#555] mt-1">We respond within 24 hours.</div>
              </div>
            </div>
            <div className="flex gap-4">
              <MessageCircle strokeWidth={1.5} className="w-5 h-5 text-[#F27D97] shrink-0 mt-1" />
              <div>
                <div className="overline text-[#111]">Concierge / WhatsApp</div>
                <a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noreferrer" className="block mt-1 text-[#111] hover:text-[#F27D97]" data-testid="whatsapp-link">+91 8796585614</a>
                <div className="text-xs text-[#555] mt-1">Mon–Sat · 9:00 AM – 6:00 PM</div>
              </div>
            </div>
            <div className="flex gap-4">
              <MapPin strokeWidth={1.5} className="w-5 h-5 text-[#F27D97] shrink-0 mt-1" />
              <div>
                <div className="overline text-[#111]">Corporate Suite</div>
                <div className="mt-1 text-[#111]">ShreeHub Luxury Retail<br />India</div>
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <a href="https://instagram.com/" target="_blank" rel="noreferrer" className="p-3 rounded-full border border-[#EAEAEA] hover:border-[#F27D97]" data-testid="contact-instagram"><Instagram strokeWidth={1.5} className="w-4 h-4" /></a>
              <a href="https://facebook.com/" target="_blank" rel="noreferrer" className="p-3 rounded-full border border-[#EAEAEA] hover:border-[#F27D97]" data-testid="contact-facebook"><Facebook strokeWidth={1.5} className="w-4 h-4" /></a>
            </div>
          </div>

          <form onSubmit={submit} className="lg:col-span-7 space-y-5" data-testid="contact-form">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs text-[#555] mb-1.5">Name</label>
                <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="contact-name" className="w-full border border-[#EAEAEA] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#93CEBF]" />
              </div>
              <div>
                <label className="block text-xs text-[#555] mb-1.5">Email</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="contact-email" className="w-full border border-[#EAEAEA] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#93CEBF]" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#555] mb-1.5">Subject</label>
              <input type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} data-testid="contact-subject" className="w-full border border-[#EAEAEA] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#93CEBF]" />
            </div>
            <div>
              <label className="block text-xs text-[#555] mb-1.5">Message</label>
              <textarea required rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} data-testid="contact-message" className="w-full border border-[#EAEAEA] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#93CEBF]" />
            </div>
            <button type="submit" disabled={busy} className="btn-primary disabled:opacity-60" data-testid="contact-submit">{busy ? "Sending..." : "Send Message"}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
