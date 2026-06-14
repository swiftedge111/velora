import { useState } from "react";
import {
  Save,
  Package,
  User,
  MapPin,
  MessageSquare,
  Megaphone,
  Lock,
  Flag,
  Hash,
  Copy,
  CheckCircle,
  ArrowRight,
  Loader2,
  Plus,
} from "lucide-react";
import { CATEGORY_OPTIONS } from "../../types/package";
import type { Package as PackageType } from "../../types/package";
import { STATUS_CATALOG, getStatusInfo, toneText } from "../../lib/statusCatalog";
import { createPackage, ApiError } from "../../lib/api";
import type { PackageInput } from "../../lib/api";

interface Props {
  onDone: () => void;
}

function Field({
  label,
  required,
  children,
  hint,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </span>
      {children}
      {hint && <span className="text-[11px] text-slate-400 mt-1 block">{hint}</span>}
    </label>
  );
}

const emptyForm = () => ({
  senderName: "",
  senderEmail: "",
  senderPhone: "",
  senderAddress: "",
  senderCity: "",
  senderCountry: "",
  recipientName: "",
  recipientEmail: "",
  recipientPhone: "",
  recipientAddress: "",
  recipientCity: "",
  recipientCountry: "",
  category: "",
  customCategory: "",
  description: "",
  weight: "",
  dimensions: "",
  declaredValue: "",
  estimatedDelivery: "",
  senderNote: "",
  adminComment: "",
  internalNote: "",
  initialStatus: "Registered",
  initialLocation: "",
  initialNote: "",
});

const inputClass =
  "w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-shadow";

const AdminRegisterPackage = ({ onDone }: Props) => {
  const [form, setForm] = useState(emptyForm());
  const [notify, setNotify] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<PackageType | null>(null);
  const [copied, setCopied] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const statusInfo = getStatusInfo(form.initialStatus);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.category === "Other" && !form.customCategory.trim()) {
      setError("Please type the product name for the 'Other' category.");
      return;
    }

    setSaving(true);
    const payload: PackageInput = { ...form, notify };
    try {
      const { package: pkg } = await createPackage(payload);
      setCreated(pkg);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not register the package.");
    } finally {
      setSaving(false);
    }
  };

  const copyTracking = () => {
    if (!created) return;
    navigator.clipboard?.writeText(created.trackingNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const registerAnother = () => {
    setForm(emptyForm());
    setCreated(null);
    setError("");
  };

  // ─── Success state ───
  if (created) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-br from-primary-600 to-primary-800 px-6 py-8 text-center text-white">
            <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold">Package Registered</h3>
            <p className="text-sm text-white/70 mt-1">
              Share this tracking number with the recipient.
            </p>
            <div className="mt-5 inline-flex items-center gap-3 bg-white/10 border border-white/20 rounded-xl px-4 py-3">
              <Hash className="w-5 h-5 text-white/70" />
              <span className="font-mono text-xl font-bold tracking-wider">
                {created.trackingNumber}
              </span>
              <button
                onClick={copyTracking}
                className="ml-1 p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                title="Copy tracking number"
              >
                {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="p-6 flex flex-col sm:flex-row gap-3">
            <button onClick={onDone} className="btn-primary flex-1 flex items-center justify-center gap-2">
              View All Packages
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={`#track/${encodeURIComponent(created.trackingNumber)}`}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-3 text-sm font-medium text-center text-slate-600 hover:text-slate-900 border border-slate-200 rounded-xl transition-colors"
            >
              Open Tracking Page
            </a>
            <button
              onClick={registerAnother}
              className="px-5 py-3 text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Register Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Form ───
  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tracking number note */}
        <div className="bg-primary-50 border border-primary-100 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shrink-0">
            <Hash className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Tracking number is generated automatically</p>
            <p className="text-xs text-slate-500">
              A unique <span className="font-mono">VL-</span> number is assigned when you register the package.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        {/* Sender */}
        <Section icon={<User className="w-4 h-4 text-blue-600" />} iconBg="bg-blue-50" title="Sender Details" subtitle="Person or business sending the package">
          <Field label="Full Name / Company" required>
            <input value={form.senderName} onChange={(e) => update("senderName", e.target.value)} className={inputClass} placeholder="e.g. TechCorp Ltd" required />
          </Field>
          <Field label="Email" required>
            <input type="email" value={form.senderEmail} onChange={(e) => update("senderEmail", e.target.value)} className={inputClass} placeholder="sender@example.com" required />
          </Field>
          <Field label="Phone">
            <input value={form.senderPhone} onChange={(e) => update("senderPhone", e.target.value)} className={inputClass} placeholder="+1 415 555 0101" />
          </Field>
          <Field label="Address" required>
            <input value={form.senderAddress} onChange={(e) => update("senderAddress", e.target.value)} className={inputClass} placeholder="123 Market St" required />
          </Field>
          <Field label="City" required>
            <input value={form.senderCity} onChange={(e) => update("senderCity", e.target.value)} className={inputClass} placeholder="San Francisco" required />
          </Field>
          <Field label="Country" required>
            <input value={form.senderCountry} onChange={(e) => update("senderCountry", e.target.value)} className={inputClass} placeholder="United States" required />
          </Field>
        </Section>

        {/* Recipient */}
        <Section icon={<MapPin className="w-4 h-4 text-green-600" />} iconBg="bg-green-50" title="Recipient Details" subtitle="Where the package is being delivered">
          <Field label="Full Name" required>
            <input value={form.recipientName} onChange={(e) => update("recipientName", e.target.value)} className={inputClass} placeholder="e.g. Jane Cooper" required />
          </Field>
          <Field label="Email" required>
            <input type="email" value={form.recipientEmail} onChange={(e) => update("recipientEmail", e.target.value)} className={inputClass} placeholder="recipient@example.com" required />
          </Field>
          <Field label="Phone">
            <input value={form.recipientPhone} onChange={(e) => update("recipientPhone", e.target.value)} className={inputClass} placeholder="+44 20 7123 4567" />
          </Field>
          <Field label="Address" required>
            <input value={form.recipientAddress} onChange={(e) => update("recipientAddress", e.target.value)} className={inputClass} placeholder="45 Oxford Street" required />
          </Field>
          <Field label="City" required>
            <input value={form.recipientCity} onChange={(e) => update("recipientCity", e.target.value)} className={inputClass} placeholder="London" required />
          </Field>
          <Field label="Country" required>
            <input value={form.recipientCountry} onChange={(e) => update("recipientCountry", e.target.value)} className={inputClass} placeholder="United Kingdom" required />
          </Field>
        </Section>

        {/* Package details */}
        <Section icon={<Package className="w-4 h-4 text-amber-600" />} iconBg="bg-amber-50" title="Package Details" subtitle="What's being shipped">
          <Field label="Product / Category" required>
            <select value={form.category} onChange={(e) => update("category", e.target.value)} className={inputClass} required>
              <option value="">Select a product...</option>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          {form.category === "Other" ? (
            <Field label="Type the Product" required hint="Not in the list? Enter the exact product name.">
              <input value={form.customCategory} onChange={(e) => update("customCategory", e.target.value)} className={inputClass} placeholder="e.g. Industrial Water Pump" required />
            </Field>
          ) : (
            <Field label="Declared Value ($)" required>
              <input type="number" value={form.declaredValue} onChange={(e) => update("declaredValue", e.target.value)} className={inputClass} placeholder="5000" min="0" required />
            </Field>
          )}
          {form.category === "Other" && (
            <Field label="Declared Value ($)" required>
              <input type="number" value={form.declaredValue} onChange={(e) => update("declaredValue", e.target.value)} className={inputClass} placeholder="5000" min="0" required />
            </Field>
          )}
          <Field label="Weight">
            <input value={form.weight} onChange={(e) => update("weight", e.target.value)} className={inputClass} placeholder="e.g. 25 kg" />
          </Field>
          <Field label="Dimensions">
            <input value={form.dimensions} onChange={(e) => update("dimensions", e.target.value)} className={inputClass} placeholder="e.g. 60 × 40 × 35 cm" />
          </Field>
          <Field label="Estimated Delivery">
            <input type="date" value={form.estimatedDelivery} onChange={(e) => update("estimatedDelivery", e.target.value)} className={inputClass} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description" required hint="Product information / contents the recipient will see.">
              <input value={form.description} onChange={(e) => update("description", e.target.value)} className={inputClass} placeholder="Brief description of the contents" required />
            </Field>
          </div>
        </Section>

        {/* Initial status */}
        <Section icon={<Flag className="w-4 h-4 text-indigo-600" />} iconBg="bg-indigo-50" title="Starting Status" subtitle="The first stage on the tracking timeline">
          <Field label="Status" required>
            <select value={form.initialStatus} onChange={(e) => update("initialStatus", e.target.value)} className={inputClass} required>
              {STATUS_CATALOG.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Location">
            <input value={form.initialLocation} onChange={(e) => update("initialLocation", e.target.value)} className={inputClass} placeholder="e.g. San Francisco, US" />
          </Field>
          <div className="sm:col-span-2 bg-slate-50 rounded-xl px-4 py-3">
            <p className={`text-xs font-semibold ${toneText(statusInfo.tone)}`}>{statusInfo.label}</p>
            <p className="text-xs text-slate-500 mt-0.5">{statusInfo.description || "Custom status."}</p>
          </div>
          <div className="sm:col-span-2">
            <Field label="Stage Note" hint="Optional note shown on this first stage of the timeline.">
              <input value={form.initialNote} onChange={(e) => update("initialNote", e.target.value)} className={inputClass} placeholder="e.g. Parcel received at our facility." />
            </Field>
          </div>
        </Section>

        {/* Sender's note (public) */}
        <Section icon={<MessageSquare className="w-4 h-4 text-cyan-600" />} iconBg="bg-cyan-50" title="Sender's Note to Recipient" subtitle="Public — shown to the recipient on the tracking page" single>
          <textarea value={form.senderNote} onChange={(e) => update("senderNote", e.target.value)} className={`${inputClass} resize-none`} rows={2} placeholder="A message from the sender to the recipient (e.g. handling instructions)..." />
        </Section>

        {/* Admin comment (public) */}
        <Section icon={<Megaphone className="w-4 h-4 text-orange-600" />} iconBg="bg-orange-50" title="Admin Comment" subtitle="Public — what the recipient should do next about their package" single>
          <textarea value={form.adminComment} onChange={(e) => update("adminComment", e.target.value)} className={`${inputClass} resize-none`} rows={2} placeholder="e.g. Customs requires a copy of your ID before we can release this parcel." />
        </Section>

        {/* Internal note (private) */}
        <Section icon={<Lock className="w-4 h-4 text-slate-600" />} iconBg="bg-slate-100" title="Internal Note" subtitle="Private — visible only to admins, never shown to the public" single>
          <textarea value={form.internalNote} onChange={(e) => update("internalNote", e.target.value)} className={`${inputClass} resize-none`} rows={2} placeholder="Internal notes, reminders, or handling details for your team..." />
        </Section>

        {/* Notify toggle */}
        <label className="flex items-start gap-3 bg-white rounded-2xl border border-slate-200 p-4 cursor-pointer">
          <input
            type="checkbox"
            checked={notify}
            onChange={(e) => setNotify(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-primary-600"
          />
          <span>
            <span className="text-sm font-medium text-slate-900">
              Email the recipient that their package has been registered
            </span>
            <span className="block text-xs text-slate-500 mt-0.5">
              Sends a branded email with the tracking number and a link to track. Recommended.
            </span>
          </span>
        </label>

        {/* Submit */}
        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Registering..." : "Register Package"}
          </button>
          <button type="button" onClick={onDone} className="px-6 py-3 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

/** Card wrapper for a titled section of the form. */
function Section({
  icon,
  iconBg,
  title,
  subtitle,
  children,
  single,
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  single?: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
        <div className={`w-9 h-9 ${iconBg} rounded-lg flex items-center justify-center`}>{icon}</div>
        <div>
          <h3 className="font-semibold text-slate-900 text-sm">{title}</h3>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>
      <div className={single ? "p-6" : "p-6 grid sm:grid-cols-2 gap-4"}>{children}</div>
    </div>
  );
}

export default AdminRegisterPackage;
