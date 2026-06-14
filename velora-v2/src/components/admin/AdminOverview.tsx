import { useEffect, useState } from "react";
import {
  Package as PackageIcon,
  Truck,
  CheckCircle,
  AlertTriangle,
  DollarSign,
  BarChart3,
  Loader2,
} from "lucide-react";
import { fetchStats, listPackages, ApiError } from "../../lib/api";
import type { DashboardStats, Package } from "../../types/package";
import { toneBadge, toneDot } from "../../lib/statusCatalog";

const AdminOverview = () => {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([fetchStats(), listPackages()])
      .then(([stats, pkgs]) => {
        if (!active) return;
        setData(stats);
        setRecent(pkgs.packages.slice(0, 5));
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : "Failed to load dashboard.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return <div className="text-center text-red-500 py-20 text-sm">{error || "No data."}</div>;
  }

  const { stats, charts } = data;
  const cards = [
    { label: "Total Packages", value: stats.total, icon: <PackageIcon className="w-5 h-5" />, color: "bg-primary-50 text-primary-600" },
    { label: "In Transit", value: stats.inTransit, icon: <Truck className="w-5 h-5" />, color: "bg-amber-50 text-amber-600" },
    { label: "Delivered", value: stats.delivered, icon: <CheckCircle className="w-5 h-5" />, color: "bg-green-50 text-green-600" },
    { label: "Needs Attention", value: stats.attention, icon: <AlertTriangle className="w-5 h-5" />, color: "bg-red-50 text-red-600" },
  ];

  const maxDaily = Math.max(1, ...charts.last7Days.map((d) => d.count));
  const maxStatus = Math.max(1, ...charts.statusDistribution.map((s) => s.count));

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${card.color}`}>
              {card.icon}
            </div>
            <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            <p className="text-sm text-slate-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Total value */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
        <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
          <DollarSign className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900">${stats.totalValue.toLocaleString()}</p>
          <p className="text-sm text-slate-500">Total Declared Value Across All Shipments</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Last 7 days bar chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-4 h-4 text-primary-600" />
            <h3 className="font-semibold text-slate-900 text-sm">Packages Registered — Last 7 Days</h3>
          </div>
          <div className="flex items-end justify-between gap-2 h-44">
            {charts.last7Days.map((d) => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-xs font-semibold text-slate-700">{d.count}</span>
                <div
                  className="w-full max-w-10 bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg transition-all"
                  style={{ height: `${Math.max(4, (d.count / maxDaily) * 100)}%` }}
                  title={`${d.count} on ${d.label}`}
                />
                <span className="text-[10px] text-slate-400 whitespace-nowrap">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-4 h-4 text-primary-600 rotate-90" />
            <h3 className="font-semibold text-slate-900 text-sm">Current Status Distribution</h3>
          </div>
          {charts.statusDistribution.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No packages yet.</p>
          ) : (
            <div className="space-y-3">
              {charts.statusDistribution.map((s) => (
                <div key={s.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">{s.label}</span>
                    <span className="text-slate-400">{s.count}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${toneDot(s.tone)}`}
                      style={{ width: `${(s.count / maxStatus) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent packages */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Recent Packages</h3>
          <p className="text-xs text-slate-500">Latest consignments registered in the system</p>
        </div>
        {recent.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">No packages registered yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="text-left px-6 py-3">Tracking #</th>
                  <th className="text-left px-6 py-3">Sender</th>
                  <th className="text-left px-6 py-3">Recipient</th>
                  <th className="text-left px-6 py-3">Status</th>
                  <th className="text-right px-6 py-3">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-3">
                      <p className="font-mono text-xs text-slate-700 font-medium">{pkg.trackingNumber}</p>
                    </td>
                    <td className="px-6 py-3">
                      <p className="font-medium text-slate-900 text-sm">{pkg.senderName}</p>
                      <p className="text-xs text-slate-400">{pkg.senderCity}, {pkg.senderCountry}</p>
                    </td>
                    <td className="px-6 py-3">
                      <p className="font-medium text-slate-900 text-sm">{pkg.recipientName}</p>
                      <p className="text-xs text-slate-400">{pkg.recipientCity}, {pkg.recipientCountry}</p>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOverview;
