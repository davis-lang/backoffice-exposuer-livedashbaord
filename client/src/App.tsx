import { useState, useCallback } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation, Link } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AlertPanel } from "./components/AlertPanel";
import ExposureDashboard from "./pages/ExposureDashboard";
import PnLReportPage from "./pages/PnLReport";
import { Alert, INITIAL_ALERTS } from "./lib/mockData";
import {
  Activity, BarChart3, Settings, Shield, Users, Zap,
  ChevronRight, Crosshair
} from "lucide-react";
import { toast } from "sonner";

// ─── Sidebar Nav ──────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { path: "/", label: "Live Exposure", icon: Activity, story: "6.1" },
  { path: "/pnl", label: "P&L Reports", icon: BarChart3, story: "7.1" },
  { path: "/users", label: "User Exposure", icon: Users, story: "4.1", placeholder: true },
  { path: "/controls", label: "Auto Controls", icon: Zap, story: "5.x", placeholder: true },
  { path: "/audit", label: "Audit Trail", icon: Shield, story: "5.9", placeholder: true },
  { path: "/settings", label: "Settings", icon: Settings, story: "", placeholder: true },
];

function Sidebar({ currentPath }: { currentPath: string }) {
  return (
    <aside className="w-56 shrink-0 flex flex-col bg-sidebar border-r border-sidebar-border h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-sidebar-border">
        <div className="w-7 h-7 rounded bg-blue-100 border border-blue-300 flex items-center justify-center">
          <Crosshair size={14} className="text-blue-600" />
        </div>
        <div>
          <div className="text-sm font-bold text-foreground tracking-tight">Killshot</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Risk Back Office</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <div className="text-[9px] text-muted-foreground uppercase tracking-widest px-2 mb-2">Risk Management</div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentPath === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <div
                className={`
                  flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-all duration-150 cursor-pointer group
                  ${active
                    ? "bg-blue-100 text-blue-700 border border-blue-200"
                    : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent"
                  }
                `}
                onClick={item.placeholder ? (e) => {
                  e.preventDefault();
                  toast.info("Feature coming soon", { description: `Story ${item.story} is in the implementation queue.` });
                } : undefined}
              >
                <Icon size={15} className={active ? "text-blue-700" : ""} />
                <span className="flex-1 font-medium">{item.label}</span>
                {item.story && (
                  <span className={`text-[9px] font-data px-1.5 py-0.5 rounded ${
                    active ? "bg-blue-200 text-blue-700" : "bg-muted text-muted-foreground"
                  }`}>
                    {item.story}
                  </span>
                )}
                {active && <ChevronRight size={12} className="text-blue-700" />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-blue-100 border border-blue-300 flex items-center justify-center text-[11px] font-bold text-blue-700">
            RM
          </div>
          <div>
            <div className="text-xs font-medium text-foreground">Risk Manager</div>
            <div className="text-[10px] text-muted-foreground">admin@killshot.gg</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ─── Top Header ───────────────────────────────────────────────────────────────

function TopHeader({
  title,
  alerts,
  onAcknowledge,
  onAcknowledgeAll,
}: {
  title: string;
  alerts: Alert[];
  onAcknowledge: (id: string) => void;
  onAcknowledgeAll: () => void;
}) {
  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-6 border-b border-border bg-background sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-foreground">{title}</span>
        <div className="flex items-center gap-1.5 ml-3">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot" />
          <span className="text-[10px] text-emerald-400 font-medium uppercase tracking-wider">Live Feed Active</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <AlertPanel alerts={alerts} onAcknowledge={onAcknowledge} onAcknowledgeAll={onAcknowledgeAll} />
      </div>
    </header>
  );
}

// ─── Page Title Map ───────────────────────────────────────────────────────────

const PAGE_TITLES: Record<string, string> = {
  "/": "Live Exposure Dashboard — Story 6.1",
  "/pnl": "Match P&L Reports — Story 7.1",
  "/users": "User Exposure — Story 4.1",
  "/controls": "Automated Controls — Story 5.x",
  "/audit": "Audit Trail — Story 5.9",
  "/settings": "Settings",
};

// ─── App ──────────────────────────────────────────────────────────────────────

function AppLayout() {
  const [location] = useLocation();
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);

  const handleNewAlert = useCallback((alert: Alert) => {
    setAlerts((prev) => [alert, ...prev]);
    // Show toast for critical alerts
    if (alert.severity === "CRITICAL") {
      toast.error(alert.title, { description: alert.description, duration: 5000 });
    } else if (alert.severity === "WARNING") {
      toast.warning(alert.title, { description: alert.description, duration: 4000 });
    }
  }, []);

  const handleAcknowledge = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
  }, []);

  const handleAcknowledgeAll = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, acknowledged: true })));
  }, []);

  const title = PAGE_TITLES[location] || "Killshot Back Office";

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar currentPath={location} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopHeader
          title={title}
          alerts={alerts}
          onAcknowledge={handleAcknowledge}
          onAcknowledgeAll={handleAcknowledgeAll}
        />

        <main className="flex-1 overflow-y-auto p-6">
          <Switch>
            <Route path="/" component={() => <ExposureDashboard onNewAlert={handleNewAlert} />} />
            <Route path="/pnl" component={PnLReportPage} />
            <Route>
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground/40">
                <p className="text-sm">This feature is in the implementation queue.</p>
              </div>
            </Route>
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster position="bottom-right" theme="light" />
          <AppLayout />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
