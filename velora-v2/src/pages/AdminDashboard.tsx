import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  PackagePlus,
  LogOut,
  Menu,
  X,
  Shield,
  ChevronRight,
  Truck,
  ExternalLink,
} from "lucide-react";
import AdminOverview from "../components/admin/AdminOverview";
import AdminPackages from "../components/admin/AdminPackages";
import AdminRegisterPackage from "../components/admin/AdminRegisterPackage";
import { getAdmin } from "../lib/api";

type Section = "overview" | "packages" | "register";

const NAV_ITEMS: { id: Section; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: "packages", label: "All Packages", icon: <Package className="w-5 h-5" /> },
  { id: "register", label: "Register Package", icon: <PackagePlus className="w-5 h-5" /> },
];

interface Props {
  onBack: () => void;
}

const AdminDashboard = ({ onBack }: Props) => {
  const [activeSection, setActiveSection] = useState<Section>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const admin = getAdmin();

  const handleNav = (section: Section) => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ═══ Sidebar ═══ */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm">Velora Admin</h1>
              <p className="text-[10px] text-slate-400">Consignment Panel</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeSection === item.id
                  ? "bg-primary-600 text-white shadow-lg shadow-primary-600/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="flex-1 text-left">{item.label}</span>
              {activeSection === item.id && (
                <ChevronRight className="w-4 h-4 opacity-60" />
              )}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 bg-primary-600/20 rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-primary-400 uppercase">
                {admin?.name?.[0] || "A"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {admin?.name || "Admin"}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {admin?.email || ""}
              </p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ═══ Main Content ═══ */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-semibold text-slate-900 text-sm sm:text-base">
                {NAV_ITEMS.find((n) => n.id === activeSection)?.label || "Dashboard"}
              </h2>
              <p className="text-xs text-slate-400 hidden sm:flex items-center gap-1">
                <Truck className="w-3 h-3" />
                Manage your consignment operations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="#"
              className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary-600 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View site
            </a>
            <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
              Online
            </span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeSection === "overview" && <AdminOverview />}
          {activeSection === "packages" && (
            <AdminPackages onRegister={() => handleNav("register")} />
          )}
          {activeSection === "register" && (
            <AdminRegisterPackage
              onDone={() => handleNav("packages")}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
