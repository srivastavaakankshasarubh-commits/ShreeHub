import { useState } from "react";

const SIZES = [
  { size: "0-3M", age: "0–3 months", height: "50–62 cm", weight: "3–6 kg", chest: "38–42 cm" },
  { size: "3-6M", age: "3–6 months", height: "62–68 cm", weight: "6–8 kg", chest: "42–44 cm" },
  { size: "6-12M", age: "6–12 months", height: "68–80 cm", weight: "8–10 kg", chest: "44–48 cm" },
  { size: "12-18M", age: "12–18 months", height: "80–86 cm", weight: "10–12 kg", chest: "48–50 cm" },
  { size: "18-24M", age: "18–24 months", height: "86–92 cm", weight: "12–14 kg", chest: "50–52 cm" },
  { size: "2-3Y", age: "2–3 years", height: "92–98 cm", weight: "14–16 kg", chest: "52–54 cm" },
  { size: "3-4Y", age: "3–4 years", height: "98–104 cm", weight: "16–18 kg", chest: "54–56 cm" },
  { size: "4-5Y", age: "4–5 years", height: "104–110 cm", weight: "18–20 kg", chest: "56–58 cm" },
];

export default function SizeGuide() {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");

  const suggested = (() => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (!h && !w) return null;
    return SIZES.find((s) => {
      const [hMin, hMax] = s.height.replace(" cm", "").split("–").map(parseFloat);
      const [wMin, wMax] = s.weight.replace(" kg", "").split("–").map(parseFloat);
      if (h && (h < hMin || h > hMax)) return false;
      if (w && (w < wMin || w > wMax)) return false;
      return true;
    }) || SIZES[SIZES.length - 1];
  })();

  return (
    <div className="px-6 md:px-12 lg:px-24 py-16 lg:py-24" data-testid="size-guide-page">
      <div className="max-w-5xl mx-auto">
        <div className="overline text-[#93CEBF] mb-5">Fit Guide</div>
        <h1 className="font-display text-5xl sm:text-6xl font-light">Size Guide & Calculator.</h1>
        <p className="mt-5 text-[#555] max-w-2xl leading-relaxed">For the perfect fit, find your little one's measurements and match below — or use our calculator.</p>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 bg-[#F9F9F9] rounded-2xl p-8" data-testid="size-calculator">
            <div className="overline text-[#93CEBF] mb-5">Quick Calculator</div>
            <label className="block text-xs text-[#555] mb-1.5">Child's height (cm)</label>
            <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} data-testid="height-input" className="w-full border border-[#EAEAEA] bg-white rounded-lg px-4 py-3 text-sm mb-5 focus:outline-none focus:border-[#93CEBF]" />
            <label className="block text-xs text-[#555] mb-1.5">Child's weight (kg)</label>
            <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} data-testid="weight-input" className="w-full border border-[#EAEAEA] bg-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#93CEBF]" />
            {suggested && (
              <div className="mt-6 p-5 rounded-xl bg-white border border-[#F27D97]" data-testid="size-result">
                <div className="overline text-[#F27D97]">Recommended size</div>
                <div className="font-display text-3xl mt-2">{suggested.size}</div>
                <div className="text-sm text-[#555] mt-1">Best for {suggested.age}</div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="overline text-[#111] mb-4">Full Chart</div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="size-table">
                <thead>
                  <tr className="border-b border-[#111] text-left">
                    <th className="py-3 pr-4 font-medium">Size</th>
                    <th className="py-3 pr-4 font-medium">Age</th>
                    <th className="py-3 pr-4 font-medium">Height</th>
                    <th className="py-3 pr-4 font-medium">Weight</th>
                    <th className="py-3 font-medium">Chest</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZES.map((s) => (
                    <tr key={s.size} className="border-b border-[#EAEAEA] text-[#555]">
                      <td className="py-3 pr-4 text-[#111] font-medium">{s.size}</td>
                      <td className="py-3 pr-4">{s.age}</td>
                      <td className="py-3 pr-4">{s.height}</td>
                      <td className="py-3 pr-4">{s.weight}</td>
                      <td className="py-3">{s.chest}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
