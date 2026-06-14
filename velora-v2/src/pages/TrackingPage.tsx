import { useEffect, useState, useCallback } from "react";
import {
  Search,
  Package as PackageIcon,
  MapPin,
  Megaphone,
  MessageSquare,
  Clock,
  Loader2,
  AlertCircle,
  CheckCircle,
  Truck,
  ArrowLeft,
  CalendarDays,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { trackPackage, ApiError } from "../lib/api";
import type { PublicTracking } from "../types/package";
import { toneDot, toneText, toneBadge } from "../lib/statusCatalog";

interface Props {
  initialTracking: string;
  onHome: () => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const TrackingPage = ({ initialTracking, onHome }: Props) => {
  const [query, setQuery] = useState(initialTracking);
  const [tracking, setTracking] = useState<PublicTracking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const runSearch = useCallback(async (value: string) => {
    const tn = value.trim();
    if (!tn) return;
    setLoading(true);
    setError("");
    setSearched(true);
    // Reflect the number in the URL for sharing (no remount).
    history.replaceState(null, "", `#track/${encodeURIComponent(tn)}`);
    try {
      const { tracking } = await trackPackage(tn);
      setTracking(tracking);
    } catch (err) {
      setTracking(null);
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-search when arriving via a deep link.
  useEffect(() => {
    if (initialTracking.trim()) runSearch(initialTracking);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const current = tracking?.currentStatus;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Search header */}
      <section className="relative pt-28 pb-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-blue-50" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "radial-gradient(circle, #1e40af 1px, transparent 1px)", backgroundSize: "24px 24px" }}
        />
        <div className="container-custom relative z-10">
          <button
            onClick={onHome}
            className="inline-flex items-center gap-1.5 text-sm text-secondary-500 hover:text-primary-600 transition-colors mb-5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </button>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-secondary-900 mb-2">
            Track Your Shipment
          </h1>
          <p className="text-secondary-600 mb-6 max-w-lg">
            Enter your Velora tracking number to see exactly where your consignment is — and what to do next.
          </p>

          <form onSubmit={onSubmit} className="max-w-2xl">
            <div className="flex items-center bg-white rounded-2xl shadow-lg border border-secondary-100 overflow-hidden">
              <div className="pl-4 pr-2 text-secondary-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. VL-8X2K-9P4M"
                className="flex-1 py-4 pr-2 text-[15px] sm:text-base text-secondary-900 bg-transparent outline-none placeholder:text-secondary-400 font-mono"
              />
              <button
                type="submit"
                disabled={loading}
                className="m-2 px-5 sm:px-7 py-2.5 font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-all disabled:opacity-60 flex items-center gap-2 whitespace-nowrap"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                Track
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Results */}
      <section className="container-custom flex-1 pb-16 -mt-2">
        {loading && (
          <div className="flex items-center justify-center py-20 text-secondary-400">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
        )}

        {!loading && error && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-secondary-100 shadow-sm p-8 text-center">
            <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-7 h-7 text-red-500" />
            </div>
            <h3 className="font-semibold text-secondary-900 mb-1">Shipment not found</h3>
            <p className="text-sm text-secondary-500">{error}</p>
          </div>
        )}

        {!loading && !error && !searched && (
          <div className="max-w-2xl mx-auto text-center py-16 text-secondary-400">
            <PackageIcon className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="text-sm">Enter a tracking number above to get started.</p>
          </div>
        )}

        {!loading && tracking && current && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Status hero card */}
            <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/60">Tracking Number</p>
                  <p className="font-mono text-lg font-bold">{tracking.trackingNumber}</p>
                </div>
                <div className="w-11 h-11 bg-white/15 rounded-xl flex items-center justify-center shrink-0">
                  <PackageIcon className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-6">
                <p className="text-sm text-white/60 mb-1">Current Status</p>
                <div className="flex items-center gap-2.5">
                  <span className={`w-3 h-3 rounded-full ${toneDot(current.tone)} ring-4 ring-white/20`} />
                  <p className="text-3xl sm:text-4xl font-bold tracking-tight">{current.label}</p>
                </div>
                {current.description && <p className="text-sm text-white/70 mt-2 max-w-lg">{current.description}</p>}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-green-300" />
                  <span className="text-white/80">
                    {tracking.origin.city}, {tracking.origin.country}
                  </span>
                  <span className="text-white/40">→</span>
                  <span className="text-white/80">
                    {tracking.destination.city}, {tracking.destination.country}
                  </span>
                </div>
                {tracking.estimatedDelivery && (
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-white/60" />
                    <span className="text-white/80">Est. delivery {formatDate(tracking.estimatedDelivery)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Admin comment — what to do next */}
            {tracking.adminComment && (
              <div className="bg-white rounded-2xl border-l-4 border-orange-400 border border-secondary-100 shadow-sm p-5 flex gap-4">
                <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-secondary-900">A message about your package</p>
                  <p className="text-sm text-secondary-600 mt-1 leading-relaxed">{tracking.adminComment}</p>
                </div>
              </div>
            )}

            {/* Sender's note */}
            {tracking.senderNote && (
              <div className="bg-white rounded-2xl border border-secondary-100 shadow-sm p-5 flex gap-4">
                <div className="w-10 h-10 bg-cyan-50 rounded-xl flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5 text-cyan-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-secondary-900">Note from the sender</p>
                  <p className="text-sm text-secondary-600 mt-1 leading-relaxed">{tracking.senderNote}</p>
                </div>
              </div>
            )}

            {/* Shipment summary */}
            <div className="bg-white rounded-2xl border border-secondary-100 shadow-sm p-5">
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <Detail label="Product" value={tracking.productLabel} />
                <Detail label="Description" value={tracking.description} />
                <Detail label="Weight" value={tracking.weight || "—"} />
                <Detail label="Dimensions" value={tracking.dimensions || "—"} />
                <Detail label="From" value={`${tracking.senderName} · ${tracking.origin.city}, ${tracking.origin.country}`} />
                <Detail label="To" value={`${tracking.recipientName} · ${tracking.destination.city}, ${tracking.destination.country}`} />
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-2xl border border-secondary-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-6">
                <Truck className="w-4 h-4 text-primary-600" />
                <h3 className="font-semibold text-secondary-900">Shipment Journey</h3>
              </div>
              <ol className="relative border-l-2 border-secondary-100 ml-1.5 space-y-6">
                {tracking.events.map((ev, idx) => (
                  <li key={ev.id} className="relative pl-6">
                    <span className={`absolute -left-[7px] top-1 w-3 h-3 rounded-full ring-4 ring-white ${toneDot(ev.tone)}`} />
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${toneBadge(ev.tone)}`}>{ev.label}</span>
                      {idx === 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary-600 uppercase">
                          <CheckCircle className="w-3 h-3" /> Current
                        </span>
                      )}
                    </div>
                    {ev.description && <p className={`text-xs mt-1 ${idx === 0 ? toneText(ev.tone) : "text-secondary-500"}`}>{ev.description}</p>}
                    {ev.note && <p className="text-sm text-secondary-700 mt-1 italic">“{ev.note}”</p>}
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-secondary-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDateTime(ev.occurredAt)}</span>
                      {ev.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{ev.location}</span>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <p className="text-center text-xs text-secondary-400">
              Registered with Velora on {formatDate(tracking.registeredAt)}
            </p>
          </div>
        )}
      </section>

      <Footer onAdminClick={() => (window.location.hash = "admin")} />
    </div>
  );
};

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold text-secondary-400 uppercase tracking-wider">{label}</p>
      <p className="text-secondary-800 mt-0.5">{value}</p>
    </div>
  );
}

export default TrackingPage;
