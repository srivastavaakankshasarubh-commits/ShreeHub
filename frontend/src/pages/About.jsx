import { Leaf, Sparkles, Truck, RotateCcw, Box } from "lucide-react";
import { LIFESTYLE_IMG, TEXTURE_IMG, BRAND } from "../lib/brand";

export default function About() {
  return (
    <div data-testid="about-page">
      <section className="px-6 md:px-12 lg:px-24 py-16 lg:py-24">
        <div className="max-w-5xl mx-auto">
          <div className="overline text-[#93CEBF] mb-5">About ShreeHub</div>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light leading-[1.02]">
            Welcome to <span className="italic text-[#F27D97]">ShreeHub</span>.
          </h1>
          <p className="mt-8 text-xl text-[#555] font-light max-w-3xl leading-relaxed">
            Where uncompromised comfort meets modern style.
          </p>
        </div>
      </section>

      <section className="px-6 md:px-12 lg:px-24 py-12 lg:py-16 border-t border-[#EAEAEA]">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 text-[#555] leading-relaxed space-y-6">
            <p>At ShreeHub, our journey began with a simple, heartfelt realization: children's clothing shouldn't force parents to choose between aesthetic elegance and pure comfort. The first five years of a child's life are full of milestones, exploration, and sensitive skin — which means what they wear matters deeply.</p>
            <p>We have meticulously crafted a luxury range of Premium Quality Kids Clothing and Everyday Essentials. Our signature color palette — featuring a delicate, playful pink and a calming, refreshing seafoam green — is inspired by the pure joy, vibrant energy, and innocence of early childhood.</p>
          </div>
          <div className="lg:col-span-5">
            <img src={LIFESTYLE_IMG} alt="" className="w-full h-[420px] object-cover rounded-2xl" />
          </div>
        </div>
      </section>

      <section className="px-6 md:px-12 lg:px-24 py-16 lg:py-20 border-t border-[#EAEAEA]">
        <div className="max-w-5xl mx-auto">
          <div className="overline text-[#93CEBF] mb-5">Why We Are Different</div>
          <h2 className="font-display text-3xl sm:text-4xl font-light max-w-2xl leading-tight">
            We don't just design garments — we deliver peace of mind to conscious parents.
          </h2>
          <p className="mt-6 text-[#555] max-w-3xl leading-relaxed">
            Every fabric we source, every stitch we line, and every snap-button we select undergoes rigorous quality checks. We ensure your tiny trendsetter can play, sleep, and explore through the day with absolute freedom and effortless style.
          </p>
        </div>
      </section>

      <section className="px-6 md:px-12 lg:px-24 py-16 lg:py-20 border-t border-[#EAEAEA]">
        <div className="max-w-6xl mx-auto">
          <div className="overline text-[#93CEBF] mb-5">Services & Customer Experience</div>
          <h2 className="font-display text-4xl sm:text-5xl font-light">A premium experience, end to end.</h2>
          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
            {[
              { icon: Box, title: "Curated Essential Bundles", body: "Thoughtfully designed newborn gift sets and daily essential kits (0–12 months) that make parenting — and gifting — beautifully simple." },
              { icon: Truck, title: "Complimentary Express Shipping", body: "Fast, reliable, and secure contactless delivery straight to your doorstep across the country." },
              { icon: RotateCcw, title: "Hassle-Free Returns", body: "We want the perfect fit. Enjoy a stress-free 7-day return and exchange window if a size isn't quite right." },
              { icon: Leaf, title: "Conscious Eco-Packaging", body: "Our love for children extends to the planet they will inherit. All ShreeHub orders arrive in sustainable, biodegradable packaging." },
            ].map((s, i) => (
              <div key={i} className="flex gap-5" data-testid={`service-${i}`}>
                <s.icon strokeWidth={1.25} className="w-7 h-7 text-[#F27D97] shrink-0 mt-1" />
                <div>
                  <h3 className="font-display text-2xl font-normal">{s.title}</h3>
                  <p className="mt-2 text-[#555] leading-relaxed">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
