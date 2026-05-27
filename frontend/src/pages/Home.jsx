import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Leaf, Scissors, Sparkles, ArrowRight, Heart } from "lucide-react";
import api from "../lib/api";
import { BRAND, HERO_IMG, LIFESTYLE_IMG, inr, resolveImage } from "../lib/brand";
import ProductCard from "../components/ProductCard";

const fadeUp = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } };

export default function Home() {
  const [featured, setFeatured] = useState([]);
  useEffect(() => {
    api.get("/products", { params: { featured: true } }).then((r) => setFeatured(r.data.slice(0, 4))).catch(() => {});
  }, []);

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="px-6 md:px-12 lg:px-24 pt-12 lg:pt-20 pb-20" data-testid="hero-section">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <motion.div {...fadeUp} className="lg:col-span-5 order-2 lg:order-1">
            <div className="overline text-[#93CEBF] mb-6">Premium Essentials · 0–5 yrs</div>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light leading-[0.95] tracking-tight text-[#111]">
              Smart styles<br/>for tiny<br/><span className="italic text-[#F27D97]">trendsetters.</span>
            </h1>
            <p className="mt-8 text-base leading-relaxed text-[#555] max-w-md">
              Premium, ultra-soft, and breathable essentials curated for ages 0 to 5 years. Because your little icon deserves nothing less than perfection.
            </p>
            <div className="mt-10 flex items-center gap-4 flex-wrap">
              <Link to="/shop" className="btn-primary" data-testid="hero-shop-button">
                Shop the Collection <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
              </Link>
              <Link to="/about" className="btn-outline" data-testid="hero-about-button">Our Story</Link>
            </div>
            <div className="mt-12 flex items-center gap-2 text-[#555] text-sm">
              <Heart strokeWidth={1.5} className="w-4 h-4 text-[#F27D97]" />
              100% Fine Organic Cotton · Tagless · Hypoallergenic
            </div>
          </motion.div>

          <motion.div {...fadeUp} transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }} className="lg:col-span-7 order-1 lg:order-2">
            <div className="relative">
              <div className="rounded-3xl overflow-hidden bg-[#F9F9F9]">
                <img src={HERO_IMG} alt="ShreeHub babies in pink, seafoam and cream" className="w-full h-auto" />
              </div>
              <img src={BRAND.monogram} alt="" className="absolute -bottom-6 -left-6 w-24 h-24 md:w-28 md:h-28 drop-shadow-xl hidden md:block" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* PROMISE */}
      <section className="px-6 md:px-12 lg:px-24 py-20 border-t border-[#EAEAEA]" data-testid="promise-section">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeUp} className="max-w-2xl">
            <div className="overline text-[#93CEBF] mb-5">The ShreeHub Promise</div>
            <h2 className="font-display text-4xl sm:text-5xl font-light leading-tight">Where uncompromised comfort meets modern style.</h2>
          </motion.div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
            {[
              { icon: Leaf, title: "100% Fine Organic Cotton", body: "Naturally hypoallergenic and completely chemical-free to shield your baby's delicate skin." },
              { icon: Scissors, title: "Premium Craftsmanship", body: "Tailored with flat-lock seams and tagless designs to ensure zero irritation and maximum durability." },
              { icon: Sparkles, title: "Smart Aesthetics", body: "Curated in contemporary, soothing palettes — our signature soft pink and refreshing seafoam green." },
            ].map((p, i) => (
              <motion.div key={i} {...fadeUp} transition={{ duration: 0.7, delay: i * 0.1 }} data-testid={`promise-pillar-${i}`}>
                <p.icon strokeWidth={1.25} className="w-8 h-8 text-[#F27D97]" />
                <h3 className="font-display text-2xl mt-6 font-normal">{p.title}</h3>
                <p className="mt-3 text-[#555] leading-relaxed">{p.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="px-6 md:px-12 lg:px-24 py-20 border-t border-[#EAEAEA]" data-testid="featured-section">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeUp} className="flex items-end justify-between gap-6 flex-wrap mb-12">
            <div>
              <div className="overline text-[#93CEBF] mb-4">Curated Essentials</div>
              <h2 className="font-display text-4xl sm:text-5xl font-light">Featured collection.</h2>
            </div>
            <Link to="/shop" className="text-sm text-[#111] hover:text-[#F27D97] flex items-center gap-2 transition-colors" data-testid="view-all-link">
              View all <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
            </Link>
          </motion.div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-10">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
            {featured.length === 0 && Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] bg-[#F9F9F9] rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY STRIP */}
      <section className="px-6 md:px-12 lg:px-24 py-24 border-t border-[#EAEAEA]" data-testid="community-section">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div {...fadeUp} className="lg:col-span-6 rounded-3xl overflow-hidden">
            <img src={LIFESTYLE_IMG} alt="Toddler playing in natural light" className="w-full h-[480px] object-cover" />
          </motion.div>
          <motion.div {...fadeUp} className="lg:col-span-6 lg:pl-8">
            <div className="overline text-[#93CEBF] mb-5">Join the Community</div>
            <h2 className="font-display text-4xl sm:text-5xl font-light leading-tight">For the little icons that change everything.</h2>
            <p className="mt-6 text-[#555] leading-relaxed max-w-md">
              See how other parents are styling their little ones. Share your moments with <span className="text-[#F27D97]">#ShreeHubTinyTrendsetters</span> for a chance to be featured.
            </p>
            <Link to="/shop" className="btn-pink mt-10 inline-block" data-testid="community-shop-button">Shop the Collection</Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
