import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight, Zap, Users, Package, MapPin, Plane, Search } from "lucide-react";

/** Each rotation has a heading word + matching subtitle */
const ROTATING_CONTENT = [
  {
    word: "Made Simple.",
    sub: "From pickup to delivery — we handle everything, so you don't have to.",
  },
  {
    word: "On Time.",
    sub: "Deadlines matter. Our logistics network delivers when you need it most.",
  },
  {
    word: "With Care.",
    sub: "Every parcel is handled like it's our own — because it is.",
  },
  {
    word: "Without Limits.",
    sub: "150+ countries and counting. No destination is out of reach.",
  },
  {
    word: "Reimagined.",
    sub: "Modern logistics, real-time tracking, and a team that puts you first.",
  },
];

const STATS = [
  { value: 150, suffix: "+", label: "Countries" },
  { value: 2_000_000, suffix: "M+", label: "Parcels Delivered", format: "compact" as const },
  { value: 99.7, suffix: "%", label: "On-Time Rate", decimals: 1 },
];

/** Animated counter — counts up when scrolled into view */
function AnimatedCounter({
  target,
  suffix,
  decimals = 0,
  format,
}: {
  target: number;
  suffix: string;
  decimals?: number;
  format?: "compact";
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const triggered = useRef(false);

  const startCounting = useCallback(() => {
    if (triggered.current) return;
    triggered.current = true;
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(current);
      }
    }, duration / steps);
  }, [target]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) startCounting();
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [startCounting]);

  const display =
    format === "compact"
      ? (count / 1_000_000).toFixed(1) + "M" + (suffix !== "M+" ? "" : "+")
      : decimals > 0
        ? count.toFixed(decimals)
        : Math.floor(count).toLocaleString();

  return (
    <div ref={ref} className="text-2xl sm:text-3xl font-bold text-primary-600">
      {display}
      {format !== "compact" ? suffix : ""}
    </div>
  );
}

const Hero = () => {
  const [contentIndex, setContentIndex] = useState(0);
  const [trackInput, setTrackInput] = useState("");

  // Rotate heading + subtitle every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setContentIndex((prev) => (prev + 1) % ROTATING_CONTENT.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const current = ROTATING_CONTENT[contentIndex];

  const goTrack = () => {
    const tn = trackInput.trim();
    window.location.hash = tn ? `track/${encodeURIComponent(tn)}` : "track";
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-20 lg:pt-0">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-blue-50" />

      {/* Decorative blobs */}
      <div className="absolute top-20 left-0 w-96 h-96 bg-primary-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
      <div className="absolute bottom-10 right-0 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
      <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-primary-100 rounded-full mix-blend-multiply filter blur-2xl opacity-15" />

      {/* Dot pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #1e40af 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Inject property + keyframes for running border */}
      <style>{`
        @property --border-angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes border-run {
          to { --border-angle: 360deg; }
        }
      `}</style>

      <div className="container-custom relative z-10 py-12 lg:py-0">
        {/* ↓ Changed: items-center → items-start so left col aligns from the top */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-6 items-start">

          {/* ═══ Left Content ═══ */}
          <div className="text-center lg:text-left order-2 lg:order-1 lg:-mt-20">
            {/* Badge - LAPTOP ONLY */}
            <div className="hidden lg:inline-flex items-center gap-2 bg-primary-100/60 text-primary-700 text-sm font-medium px-4 py-2 rounded-full mb-6 border border-primary-200/50">
              <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
              Trusted by 500+ Businesses Worldwide
            </div>

            {/* Heading with rotating words */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-secondary-900 leading-tight mb-4 lg:mb-6">
              Global Shipping,{" "}
              <span
                key={contentIndex}
                className="bg-gradient-to-r from-primary-600 to-blue-500 bg-clip-text text-transparent animate-slide-up inline-block"
              >
                {current.word}
              </span>
            </h1>

            {/* Rotating subtitle */}
            <p
              key={`sub-${contentIndex}`}
              className="text-base sm:text-lg text-secondary-600 mb-6 lg:mb-8 max-w-lg mx-auto lg:mx-0 animate-slide-up"
            >
              {current.sub}
            </p>

            {/* Static supporting line */}
            <p className="text-sm sm:text-base text-secondary-600 mb-4 max-w-lg mx-auto lg:mx-0">
              Already shipped with us? Enter your tracking number below to see exactly
              where your consignment is — in real time, every step of the way.
            </p>

            {/* ═══ Search Bar with Running Blue Border ═══ */}
            <div className="mb-6 lg:mb-8 max-w-lg mx-auto lg:max-w-none lg:mx-0">
              {/* Outer wrapper: rotating conic-gradient acts as animated border */}
              <div
                className="rounded-2xl"
                style={{
                  padding: "2px",
                  background:
                    "conic-gradient(from var(--border-angle, 0deg), #2563eb, #06b6d4, #3b82f6, #2563eb)",
                  animation: "border-run 3s linear infinite",
                }}
              >
                {/* Inner: white background, actual search bar */}
                <div className="flex items-center bg-white rounded-[14px]">
                  <div className="pl-4 lg:pl-5 pr-2 text-secondary-400">
                    <Search className="w-5 h-5 lg:w-6 lg:h-6" />
                  </div>
                  <input
                    type="text"
                    value={trackInput}
                    onChange={(e) => setTrackInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && goTrack()}
                    placeholder="Enter your tracking number"
                    className="flex-1 py-4 lg:py-5 pr-2 text-[15px] lg:text-[17px] text-secondary-900 bg-transparent border-none outline-none placeholder:text-secondary-400"
                  />
                  <button
                    onClick={goTrack}
                    className="m-2 px-5 lg:px-7 py-2.5 lg:py-3 text-[15px] lg:text-base font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-primary-500/25 hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <span className="lg:hidden">Track</span>
                    <span className="hidden lg:inline">Track a Parcel</span>
                  </button>
                </div>
              </div>
            </div>

            {/* ═══ "How It Works" button + Animated Stats ═══ */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 sm:gap-10">
              <a
                href="#how-it-works"
                className="btn-secondary group inline-flex items-center justify-center"
              >
                How It Works
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>

              {/* Stats with counters */}
              <div className="flex items-center gap-6 sm:gap-8">
                {STATS.map((stat) => (
                  <div key={stat.label} className="text-center">
                    <AnimatedCounter
                      target={stat.value}
                      suffix={stat.suffix}
                      decimals={stat.decimals ?? 0}
                      format={stat.format}
                    />
                    <div className="text-xs sm:text-sm text-secondary-500 mt-0.5">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ═══ Right Content — Dashboard Mockup ═══ */}
          <div className="relative order-1 lg:order-2 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md lg:max-w-lg">
              {/* Glow behind */}
              <div className="absolute -inset-4 bg-gradient-to-r from-primary-400/20 to-blue-400/20 rounded-3xl blur-2xl" />

              {/* Dashboard card */}
              <div className="relative bg-white rounded-3xl shadow-2xl p-5 sm:p-6 border border-secondary-100/80">
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-xs text-secondary-500">Tracking ID</p>
                    <p className="text-lg font-bold text-secondary-900">
                      VL-8294-3610
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <Package className="w-5 h-5 text-primary-600" />
                  </div>
                </div>

                {/* Status card */}
                <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-5 text-white mb-5">
                  <p className="text-sm opacity-80 mb-1">Current Status</p>
                  <p className="text-3xl sm:text-4xl font-bold tracking-tight">
                    In Transit
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <MapPin className="w-4 h-4 text-green-300" />
                    <span className="text-sm text-green-300">
                      Singapore Hub
                    </span>
                    <span className="text-xs opacity-60 ml-1">
                      → London, UK
                    </span>
                  </div>
                </div>

                {/* Progress steps */}
                <div className="mb-5">
                  <p className="text-sm font-semibold text-secondary-900 mb-3">
                    Shipment Progress
                  </p>
                  <div className="space-y-3">
                    {[
                      { label: "Picked Up", loc: "Shanghai, CN", done: true, icon: Package },
                      { label: "In Transit", loc: "Singapore Hub", done: true, icon: Plane },
                      { label: "Out for Delivery", loc: "London, UK", done: false, icon: MapPin },
                    ].map((step) => (
                      <div key={step.label} className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm shrink-0 ${
                            step.done
                              ? "bg-primary-100 text-primary-600"
                              : "bg-secondary-100 text-secondary-400"
                          }`}
                        >
                          <step.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-medium ${
                              step.done ? "text-secondary-900" : "text-secondary-400"
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="text-xs text-secondary-400">{step.loc}</p>
                        </div>
                        {step.done && (
                          <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                            <svg
                              className="w-3 h-3 text-green-600"
                              fill="none" viewBox="0 0 24 24"
                              stroke="currentColor" strokeWidth="3"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* ETA */}
                <div className="flex items-center justify-between py-3 px-4 bg-secondary-50 rounded-xl">
                  <span className="text-sm text-secondary-600">Estimated Delivery</span>
                  <span className="text-sm font-bold text-secondary-900">June 18, 2026</span>
                </div>
              </div>

              {/* Floating card — top right */}
              <div className="absolute -top-3 -right-3 sm:-top-4 sm:-right-6 bg-white rounded-xl shadow-lg p-3 border border-secondary-100 animate-bounce hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-secondary-900">Express Available</p>
                  <p className="text-[10px] text-green-600">2-3 Day Delivery</p>
                </div>
              </div>

              {/* Floating card — bottom left */}
              <div className="absolute -bottom-2 -left-2 sm:-bottom-4 sm:-left-8 bg-white rounded-xl shadow-lg p-3 border border-secondary-100 hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Users className="w-4 h-4 text-primary-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-secondary-900">500+ Businesses</p>
                  <p className="text-[10px] text-primary-600">Trust us daily</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;