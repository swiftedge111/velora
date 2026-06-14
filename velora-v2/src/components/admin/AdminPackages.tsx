import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  X,
  Copy,
  CheckCircle,
  Trash2,
  Pencil,
  MapPin,
  Loader2,
  ExternalLink,
  Megaphone,
  MessageSquare,
  Lock,
  Save,
  Clock,
} from "lucide-react";
import {
  listPackages,
  updatePackage,
  deletePackage,
  addEvent,
  updateEvent,
  deleteEvent,
  ApiError,
} from "../../lib/api";
import type { Package, StatusEvent } from "../../types/package";
import { STATUS_CATALOG, getStatusInfo, toneBadge, toneDot, toneText } from "../../lib/statusCatalog";

interface Props {
  onRegister: () => void;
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

function toLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const AdminPackages = ({ onRegister }: Props) => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Package | null>(null);

  const refresh = () => {
    listPackages()
      .then((res) => {
        setPackages(res.packages);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "Failed to load packages.");
        setLoading(false);
      });
  };

  useEffect(refresh, []);

  const filtered = packages.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      q === "" ||
      p.trackingNumber.toLowerCase().includes(q) ||
      p.senderName.toLowerCase().includes(q) ||
      p.recipientName.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || p.currentStatus?.key === statusFilter;
    return matchSearch && matchStatus;
  });

  // Keep the open modal in sync with list updates.
  const applyUpdate = (updated: Package) => {
    setPackages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setSelected((cur) => (cur && cur.id === updated.id ? updated : cur));
  };

  const handleDeleted = (id: string) => {
    setPackages((prev) => prev.filter((p) => p.id !== id));
    setSelected(null);
  };

  return (
    <div className="space-y-6">
      {/* Header / filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by tracking number, sender, or recipient..."
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm w-full focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Statuses</option>
            {STATUS_CATALOG.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </div>
        <button onClick={onRegister} className="btn-primary flex items-center justify-center gap-2 text-sm">
          <Plus className="w-4 h-4" />
          Register Package
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-16 text-red-500 text-sm">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">No packages found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="text-left px-6 py-3">Tracking #</th>
                  <th className="text-left px-6 py-3">Sender → Recipient</th>
                  <th className="text-left px-6 py-3">Product</th>
                  <th className="text-left px-6 py-3">Current Status</th>
                  <th className="text-right px-6 py-3">Value</th>
                  <th className="text-right px-6 py-3">Stages</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((pkg) => (
                  <tr key={pkg.id} onClick={() => setSelected(pkg)} className="hover:bg-slate-50/50 transition-colors cursor-pointer">
                    <td className="px-6 py-3">
                      <p className="font-mono text-xs text-slate-700 font-medium">{pkg.trackingNumber}</p>
                    </td>
                    <td className="px-6 py-3">
                      <p className="font-medium text-slate-900 text-sm">{pkg.senderName}</p>
                      <p className="text-xs text-slate-400">→ {pkg.recipientName} · {pkg.recipientCountry}</p>
                    </td>
                    <td className="px-6 py-3 max-w-[200px]">
                      <p className="text-sm text-slate-700 truncate">{pkg.productLabel}</p>
                      <p className="text-xs text-slate-400 truncate">{pkg.description}</p>
                    </td>
                    <td className="px-6 py-3">
                      {pkg.currentStatus ? (
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${toneBadge(pkg.currentStatus.tone)}`}>
                          {pkg.currentStatus.label}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-right font-semibold text-slate-900">
                      ${pkg.declaredValue.toLocaleString()}
                    </td>
                    <td className="px-6 py-3 text-right text-slate-500 text-xs">{pkg.events.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <PackageManager
          pkg={selected}
          onClose={() => setSelected(null)}
          onUpdated={applyUpdate}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
};

// ─────────────────────────── Detail / management modal ───────────────────────────

function PackageManager({
  pkg,
  onClose,
  onUpdated,
  onDeleted,
}: {
  pkg: Package;
  onClose: () => void;
  onUpdated: (p: Package) => void;
  onDeleted: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  // Editable notes / messages / ETA.
  const [senderNote, setSenderNote] = useState(pkg.senderNote);
  const [adminComment, setAdminComment] = useState(pkg.adminComment);
  const [internalNote, setInternalNote] = useState(pkg.internalNote);
  const [eta, setEta] = useState(pkg.estimatedDelivery ? pkg.estimatedDelivery.slice(0, 10) : "");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [noteError, setNoteError] = useState("");

  const dirty =
    senderNote !== pkg.senderNote ||
    adminComment !== pkg.adminComment ||
    internalNote !== pkg.internalNote ||
    eta !== (pkg.estimatedDelivery ? pkg.estimatedDelivery.slice(0, 10) : "");

  const copyTracking = () => {
    navigator.clipboard?.writeText(pkg.trackingNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const saveNotes = async () => {
    setSavingNotes(true);
    setNoteError("");
    try {
      const { package: updated } = await updatePackage(pkg.id, {
        senderNote,
        adminComment,
        internalNote,
        estimatedDelivery: eta,
      });
      onUpdated(updated);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 1500);
    } catch (err) {
      setNoteError(err instanceof ApiError ? err.message : "Could not save.");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete package ${pkg.trackingNumber}? This cannot be undone.`)) return;
    try {
      await deletePackage(pkg.id);
      onDeleted(pkg.id);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[88vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-mono font-semibold text-slate-900 text-lg truncate">{pkg.trackingNumber}</h3>
              <button onClick={copyTracking} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" title="Copy">
                {copied ? <CheckCircle className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              </button>
              <a href={`#track/${encodeURIComponent(pkg.trackingNumber)}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" title="Open public tracking page">
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{pkg.productLabel} · {pkg.weight || "—"} · {pkg.dimensions || "—"}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Current status banner */}
          {pkg.currentStatus && (
            <div className="rounded-xl border border-slate-200 p-4 flex items-center gap-3">
              <span className={`w-2.5 h-2.5 rounded-full ${toneDot(pkg.currentStatus.tone)}`} />
              <div className="flex-1">
                <p className={`text-sm font-semibold ${toneText(pkg.currentStatus.tone)}`}>{pkg.currentStatus.label}</p>
                <p className="text-xs text-slate-500">{pkg.currentStatus.description}</p>
              </div>
              <span className="text-xs text-slate-400 whitespace-nowrap">{formatDateTime(pkg.currentStatus.occurredAt)}</span>
            </div>
          )}

          {/* Sender & recipient */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Sender</p>
              <p className="font-semibold text-slate-900">{pkg.senderName}</p>
              <p className="text-sm text-slate-600">{pkg.senderEmail}</p>
              {pkg.senderPhone && <p className="text-sm text-slate-600">{pkg.senderPhone}</p>}
              <p className="text-sm text-slate-500 mt-1">{pkg.senderAddress}, {pkg.senderCity}, {pkg.senderCountry}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Recipient</p>
              <p className="font-semibold text-slate-900">{pkg.recipientName}</p>
              <p className="text-sm text-slate-600">{pkg.recipientEmail}</p>
              {pkg.recipientPhone && <p className="text-sm text-slate-600">{pkg.recipientPhone}</p>}
              <p className="text-sm text-slate-500 mt-1">{pkg.recipientAddress}, {pkg.recipientCity}, {pkg.recipientCountry}</p>
            </div>
          </div>

          {/* Package details */}
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Package Details</p>
            <p className="text-sm text-slate-900 font-medium">{pkg.description}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-slate-600">
              <span>Product: {pkg.productLabel}</span>
              <span>Weight: {pkg.weight || "—"}</span>
              <span>Dimensions: {pkg.dimensions || "—"}</span>
              <span>Value: <span className="font-semibold text-slate-900">${pkg.declaredValue.toLocaleString()}</span></span>
            </div>
          </div>

          {/* ═══ Timeline ═══ */}
          <Timeline pkg={pkg} onUpdated={onUpdated} />

          {/* ═══ Notes & messages ═══ */}
          <div className="space-y-4">
            <NoteField
              icon={<MessageSquare className="w-4 h-4 text-cyan-600" />}
              label="Sender's Note to Recipient"
              hint="Public — shown on the tracking page"
              value={senderNote}
              onChange={setSenderNote}
              placeholder="A message from the sender to the recipient..."
            />
            <NoteField
              icon={<Megaphone className="w-4 h-4 text-orange-600" />}
              label="Admin Comment"
              hint="Public — what the recipient should do next"
              value={adminComment}
              onChange={setAdminComment}
              placeholder="e.g. Please pay the outstanding customs duty to release your parcel."
            />
            <NoteField
              icon={<Lock className="w-4 h-4 text-slate-600" />}
              label="Internal Note"
              hint="Private — admins only"
              value={internalNote}
              onChange={setInternalNote}
              placeholder="Internal notes for your team..."
            />

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Estimated Delivery</p>
              <input
                type="date"
                value={eta}
                onChange={(e) => setEta(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {noteError && <p className="text-sm text-red-500">{noteError}</p>}

            <div className="flex items-center gap-3">
              <button
                onClick={saveNotes}
                disabled={!dirty || savingNotes}
                className="btn-primary flex items-center gap-2 text-sm disabled:opacity-50"
              >
                {savingNotes ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {notesSaved ? "Saved!" : "Save Notes & Details"}
              </button>
              <button onClick={handleDelete} className="ml-auto flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
                Delete Package
              </button>
            </div>
          </div>

          <div className="text-xs text-slate-400 flex flex-wrap gap-4 pt-2 border-t border-slate-100">
            <span>Created: {formatDateTime(pkg.createdAt)}</span>
            <span>Updated: {formatDateTime(pkg.updatedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Notes textarea ───
function NoteField({
  icon,
  label,
  hint,
  value,
  onChange,
  placeholder,
}: {
  icon: React.ReactNode;
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5">
        {icon}
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <span className="text-[11px] text-slate-400">· {hint}</span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={2}
        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm resize-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
      />
    </div>
  );
}

// ─── Timeline with add / edit / delete ───
function Timeline({ pkg, onUpdated }: { pkg: Package; onUpdated: (p: Package) => void }) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const blankDraft = { status: STATUS_CATALOG[0].key, location: "", note: "", occurredAt: "", notify: true };
  const [draft, setDraft] = useState(blankDraft);

  const startAdd = () => {
    setEditingId(null);
    setDraft(blankDraft);
    setAdding(true);
  };

  const startEdit = (ev: StatusEvent) => {
    setAdding(false);
    setEditingId(ev.id);
    setDraft({
      status: ev.status,
      location: ev.location || "",
      note: ev.note || "",
      occurredAt: toLocalInput(ev.occurredAt),
      notify: true,
    });
  };

  const cancel = () => {
    setAdding(false);
    setEditingId(null);
  };

  const submitAdd = async () => {
    setBusy(true);
    try {
      const { package: updated } = await addEvent(pkg.id, {
        status: draft.status,
        location: draft.location,
        note: draft.note,
        occurredAt: draft.occurredAt || undefined,
        notify: draft.notify,
      });
      onUpdated(updated);
      cancel();
    } finally {
      setBusy(false);
    }
  };

  const submitEdit = async (id: string) => {
    setBusy(true);
    try {
      const { package: updated } = await updateEvent(pkg.id, id, {
        status: draft.status,
        location: draft.location,
        note: draft.note,
        occurredAt: draft.occurredAt || undefined,
      });
      onUpdated(updated);
      cancel();
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Remove this stage from the timeline?")) return;
    setBusy(true);
    try {
      const { package: updated } = await deleteEvent(pkg.id, id);
      onUpdated(updated);
    } finally {
      setBusy(false);
    }
  };

  const draftInfo = getStatusInfo(draft.status);

  // Rendered as a function call (not a child component) so the inputs don't
  // remount and lose focus on every keystroke.
  const renderDraft = (onSubmit: () => void, submitLabel: string, showNotify: boolean) => (
    <div className="bg-primary-50/60 border border-primary-100 rounded-xl p-4 space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">Status</label>
          <select
            value={draft.status}
            onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500"
          >
            {STATUS_CATALOG.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">Location</label>
          <input
            value={draft.location}
            onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))}
            placeholder="e.g. Frankfurt, DE"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>
      <p className="text-[11px] text-slate-500">{draftInfo.description || "Custom status."}</p>
      <div>
        <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">Note (shown to recipient)</label>
        <textarea
          value={draft.note}
          onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
          rows={2}
          placeholder="Optional note for this stage..."
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white resize-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
      <div>
        <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">Date & Time</label>
        <input
          type="datetime-local"
          value={draft.occurredAt}
          onChange={(e) => setDraft((d) => ({ ...d, occurredAt: e.target.value }))}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500"
        />
        <span className="text-[11px] text-slate-400 ml-2">Leave blank to use now.</span>
      </div>
      {showNotify && (
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.notify}
            onChange={(e) => setDraft((d) => ({ ...d, notify: e.target.checked }))}
            className="w-4 h-4 accent-primary-600"
          />
          <span className="text-xs text-slate-600">Email the recipient about this update</span>
        </label>
      )}
      <div className="flex items-center gap-2">
        <button onClick={onSubmit} disabled={busy} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center gap-1.5">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
          {submitLabel}
        </button>
        <button onClick={cancel} className="px-4 py-2 text-sm text-slate-500 hover:text-slate-700">Cancel</button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tracking Timeline</p>
        {!adding && (
          <button onClick={startAdd} className="flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700">
            <Plus className="w-4 h-4" />
            Add Stage
          </button>
        )}
      </div>

      {adding && <div className="mb-4">{renderDraft(submitAdd, "Add Stage", true)}</div>}

      {pkg.events.length === 0 ? (
        <p className="text-sm text-slate-400 py-4 text-center">No stages yet. Add the first one.</p>
      ) : (
        <ol className="relative border-l-2 border-slate-100 ml-1.5 space-y-5">
          {pkg.events.map((ev, idx) => (
            <li key={ev.id} className="relative pl-6">
              <span className={`absolute -left-[7px] top-1 w-3 h-3 rounded-full ring-4 ring-white ${toneDot(ev.tone)}`} />
              {editingId === ev.id ? (
                renderDraft(() => submitEdit(ev.id), "Save Stage", false)
              ) : (
                <div className="group">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${toneBadge(ev.tone)}`}>{ev.label}</span>
                        {idx === 0 && <span className="text-[10px] font-semibold text-primary-600 uppercase">Current</span>}
                      </div>
                      {ev.description && <p className="text-xs text-slate-500 mt-1">{ev.description}</p>}
                      {ev.note && <p className="text-sm text-slate-700 mt-1 italic">“{ev.note}”</p>}
                      <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDateTime(ev.occurredAt)}</span>
                        {ev.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{ev.location}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEdit(ev)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" title="Edit">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => remove(ev.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500" title="Delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default AdminPackages;
