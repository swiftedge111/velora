import { useState, useEffect, useCallback } from "react";
import { Loader2 } from "lucide-react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Services from "./components/Services";
import HowItWorks from "./components/HowItWorks";
import WhyChooseUs from "./components/WhyChooseUs";
import Footer from "./components/Footer";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import TrackingPage from "./pages/TrackingPage";
import { getToken, fetchMe, clearSession } from "./lib/api";

type Route = "public" | "admin" | "track";

function parseHash(): { route: Route; trackingParam: string } {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash === "admin") return { route: "admin", trackingParam: "" };
  if (hash === "track" || hash.startsWith("track/")) {
    const trackingParam = hash.startsWith("track/")
      ? decodeURIComponent(hash.slice("track/".length))
      : "";
    return { route: "track", trackingParam };
  }
  return { route: "public", trackingParam: "" };
}

export default function App() {
  const [{ route, trackingParam }, setRouteState] = useState(parseHash);
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!getToken());
  const [authChecked, setAuthChecked] = useState(false);

  const sync = useCallback(() => setRouteState(parseHash()), []);

  useEffect(() => {
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [sync]);

  // Validate any stored token once on mount.
  useEffect(() => {
    let active = true;
    if (getToken()) {
      fetchMe()
        .then(() => active && (setIsAuthenticated(true), setAuthChecked(true)))
        .catch(() => {
          if (!active) return;
          clearSession();
          setIsAuthenticated(false);
          setAuthChecked(true);
        });
    } else {
      setAuthChecked(true);
    }
    return () => {
      active = false;
    };
  }, []);

  // Any 401 from the API drops us back to the login screen.
  useEffect(() => {
    const onUnauth = () => setIsAuthenticated(false);
    window.addEventListener("velora:unauthorized", onUnauth);
    return () => window.removeEventListener("velora:unauthorized", onUnauth);
  }, []);

  const goTo = (hash: string) => {
    window.location.hash = hash;
  };

  const handleLogin = () => {
    setIsAuthenticated(true);
    setAuthChecked(true);
  };

  const handleLogout = () => {
    clearSession();
    setIsAuthenticated(false);
    goTo("");
  };

  // ═══ Admin route ═══
  if (route === "admin") {
    if (!isAuthenticated) {
      if (!authChecked && getToken()) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-slate-900">
            <Loader2 className="w-6 h-6 text-primary-400 animate-spin" />
          </div>
        );
      }
      return <AdminLogin onLogin={handleLogin} />;
    }
    return <AdminDashboard onBack={handleLogout} />;
  }

  // ═══ Public tracking route ═══
  if (route === "track") {
    return <TrackingPage initialTracking={trackingParam} onHome={() => goTo("")} />;
  }

  // ═══ Public site ═══
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <Services />
      <HowItWorks />
      <WhyChooseUs />
      <Footer onAdminClick={() => goTo("admin")} />
    </div>
  );
}
