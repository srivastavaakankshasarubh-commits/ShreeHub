export const BRAND = {
  name: "ShreeHub",
  tagline: "Smart styles for tiny trendsetters",
  pink: "#F27D97",
  seafoam: "#93CEBF",
  logo: "https://customer-assets.emergentagent.com/job_62d93c1e-0ce7-4206-ba60-882de7dbcfc7/artifacts/6qucwh02_ShreeHub-Logo.png",
  monogram: "https://customer-assets.emergentagent.com/job_62d93c1e-0ce7-4206-ba60-882de7dbcfc7/artifacts/grutueoe_ShreeHub-Logo-2.png",
  whatsapp: process.env.REACT_APP_WHATSAPP_NUMBER || "918796585614",
  email: "concierge@shreehub.com",
};

export const HERO_IMG = "https://static.prod-images.emergentagent.com/jobs/62d93c1e-0ce7-4206-ba60-882de7dbcfc7/images/00859b9ab1ddf4d03b183f34250e5d84946597bd411dcbe9436ef0343cfa7068.png";
export const LIFESTYLE_IMG = "https://images.unsplash.com/photo-1600880291319-1a7499c191e8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDR8MHwxfHNlYXJjaHwxfHx0b2RkbGVyJTIwcGxheWluZyUyMG5hdHVyYWwlMjBsaWdodHxlbnwwfHx8fDE3Nzk4NzkzNTJ8MA&ixlib=rb-4.1.0&q=85";
export const TEXTURE_IMG = "https://images.unsplash.com/photo-1686806374120-e7ae3f19801d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwyfHxvcmdhbmljJTIwY290dG9uJTIwZmFicmljJTIwdGV4dHVyZXxlbnwwfHx8fDE3Nzk4NzkzNTJ8MA&ixlib=rb-4.1.0&q=85";

export function formatApiError(detail) {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((e) => (e?.msg ? e.msg : JSON.stringify(e))).join(" ");
  if (detail?.msg) return detail.msg;
  return String(detail);
}

export function resolveImage(src) {
  if (!src) return "";
  if (src.startsWith("http")) return src;
  if (src.startsWith("/api/")) return `${process.env.REACT_APP_BACKEND_URL}${src}`;
  // assume storage path
  return `${process.env.REACT_APP_BACKEND_URL}/api/files/${src}`;
}

export function inr(n) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
}
