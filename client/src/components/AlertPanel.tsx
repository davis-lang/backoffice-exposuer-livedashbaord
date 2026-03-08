import { useState, useRef, useEffect } from "react";
import { Bell, X, CheckCheck, AlertTriangle, Info, Zap, ShieldAlert, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert } from "@/lib/mockData";

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function AlertIcon({ type }: { type: Alert["type"] }) {
  const cls = "w-4 h-4 shrink-0";
  switch (type) {
    case "MARKET_SUSPENDED": return <ShieldAlert className={`${cls} text-red-600`} />;
    case "EXPOSURE_BREACH":  return <TrendingUp  className={`${cls} text-red-600`} />;
    case "LARGE_BET":        return <Zap         className={`${cls} text-amber-600`} />;
    case "SUSPICIOUS_PATTERN": return <AlertTriangle className={`${cls} text-amber-600`} />;
    case "MATCH_EXPOSURE":   return <TrendingUp  className={`${cls} text-amber-600`} />;
    default:                 return <Info        className={`${cls} text-blue-600`} />;
  }
}

function SeverityPill({ severity }: { severity: Alert["severity"] }) {
  const cls =
    severity === "CRITICAL" ? "bg-red-100 text-red-700 border-red-300" :
    severity === "WARNING"  ? "bg-amber-100 text-amber-700 border-amber-300" :
                              "bg-blue-100 text-blue-700 border-blue-300";
  return (
    <span className={`text-[9px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded border ${cls}`}>
      {severity}
    </span>
  );
}

function AlertItem({
  alert,
  onAcknowledge,
  isNew,
}: {
  alert: Alert;
  onAcknowledge: (id: string) => void;
  isNew: boolean;
}) {
  const unreadBorderColor =
    alert.severity === "CRITICAL" ? "bg-red-500" :
    alert.severity === "WARNING"  ? "bg-amber-500" :
                                    "bg-blue-500";

  return (
    <div
      className={`
        relative px-4 py-3 border-b border-border transition-all duration-300
        ${alert.acknowledged ? "opacity-50" : ""}
        ${isNew ? "alert-slide-in" : ""}
        ${!alert.acknowledged ? "bg-white hover:bg-slate-50" : "bg-slate-50 hover:bg-slate-100"}
      `}
    >
      {/* Unread left-border indicator */}
      {!alert.acknowledged && (
        <div className={`absolute left-0 top-0 bottom-0 w-0.5 rounded-r ${unreadBorderColor}`} />
      )}

      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          <AlertIcon type={alert.type} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-semibold text-foreground truncate">{alert.title}</span>
            <SeverityPill severity={alert.severity} />
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{alert.description}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="font-data text-[10px] text-muted-foreground">{timeAgo(alert.timestamp)}</span>
            {!alert.acknowledged && (
              <button
                onClick={() => onAcknowledge(alert.id)}
                className="text-[10px] text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1 font-medium"
              >
                <CheckCheck size={10} />
                Acknowledge
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AlertPanelProps {
  alerts: Alert[];
  onAcknowledge: (id: string) => void;
  onAcknowledgeAll: () => void;
}

export function AlertBell({ unreadCount, onClick }: { unreadCount: number; onClick: () => void }) {
  const prevCount = useRef(unreadCount);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (unreadCount > prevCount.current) {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 600);
      prevCount.current = unreadCount;
      return () => clearTimeout(t);
    }
    prevCount.current = unreadCount;
  }, [unreadCount]);

  return (
    <button
      onClick={onClick}
      className="relative flex items-center justify-center w-9 h-9 rounded-lg hover:bg-slate-100 transition-colors"
    >
      <Bell
        size={18}
        className={`transition-colors ${unreadCount > 0 ? "text-foreground" : "text-muted-foreground"}`}
      />
      {unreadCount > 0 && (
        <span
          className={`
            absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center
            bg-red-500 text-white text-[10px] font-bold rounded-full px-1
            ${pulse ? "scale-125" : "scale-100"} transition-transform duration-200
          `}
        >
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </button>
  );
}

export function AlertPanel({ alerts, onAcknowledge, onAcknowledgeAll }: AlertPanelProps) {
  const [open, setOpen] = useState(false);
  const [newAlertIds, setNewAlertIds] = useState<Set<string>>(new Set());
  const prevAlertsRef = useRef<Alert[]>(alerts);

  const unread = alerts.filter((a) => !a.acknowledged).length;

  useEffect(() => {
    const prevIds = new Set(prevAlertsRef.current.map((a) => a.id));
    const newIds = alerts.filter((a) => !prevIds.has(a.id)).map((a) => a.id);
    if (newIds.length > 0) {
      setNewAlertIds((prev) => {
        const next = new Set(prev);
        newIds.forEach((id) => next.add(id));
        return next;
      });
      setTimeout(() => {
        setNewAlertIds((prev) => {
          const next = new Set(prev);
          newIds.forEach((id) => next.delete(id));
          return next;
        });
      }, 1000);
    }
    prevAlertsRef.current = alerts;
  }, [alerts]);

  const criticalAlerts = alerts.filter((a) => a.severity === "CRITICAL" && !a.acknowledged);
  const warningAlerts  = alerts.filter((a) => a.severity === "WARNING"  && !a.acknowledged);
  const infoAlerts     = alerts.filter((a) => a.severity === "INFO"     && !a.acknowledged);
  const acknowledgedAlerts = alerts.filter((a) => a.acknowledged);

  return (
    <>
      <AlertBell unreadCount={unread} onClick={() => setOpen(!open)} />

      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/20"
            onClick={() => setOpen(false)}
          />

          {/* Panel — fully opaque white */}
          <div className="fixed right-0 top-0 bottom-0 z-50 w-96 bg-white border-l border-border flex flex-col shadow-xl alert-slide-in">

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-slate-50">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Risk Alerts</h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {unread} unread · {alerts.length} total
                </p>
              </div>
              <div className="flex items-center gap-2">
                {unread > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1"
                    onClick={onAcknowledgeAll}
                  >
                    <CheckCheck size={12} />
                    All read
                  </Button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="w-7 h-7 flex items-center justify-center rounded hover:bg-slate-200 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Summary pills — fully opaque */}
            <div className="flex items-center gap-2 px-5 py-3 border-b border-border bg-slate-50">
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-red-100 text-red-700 border border-red-300">
                {criticalAlerts.length} Critical
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-700 border border-amber-300">
                {warningAlerts.length} Warning
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-700 border border-blue-300">
                {infoAlerts.length} Info
              </span>
            </div>

            {/* Alert list */}
            <ScrollArea className="flex-1 bg-white">
              {alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                  <Bell size={28} className="mb-3" />
                  <p className="text-sm">No alerts</p>
                </div>
              ) : (
                <>
                  {alerts.filter((a) => !a.acknowledged).length > 0 && (
                    <>
                      <div className="px-4 pt-3 pb-1.5">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Unread</span>
                      </div>
                      {alerts
                        .filter((a) => !a.acknowledged)
                        .sort((a, b) => {
                          const sev = { CRITICAL: 0, WARNING: 1, INFO: 2 };
                          return sev[a.severity] - sev[b.severity];
                        })
                        .map((alert) => (
                          <AlertItem
                            key={alert.id}
                            alert={alert}
                            onAcknowledge={onAcknowledge}
                            isNew={newAlertIds.has(alert.id)}
                          />
                        ))}
                    </>
                  )}

                  {acknowledgedAlerts.length > 0 && (
                    <>
                      <div className="px-4 pt-4 pb-1.5">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Acknowledged</span>
                      </div>
                      {acknowledgedAlerts
                        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                        .map((alert) => (
                          <AlertItem
                            key={alert.id}
                            alert={alert}
                            onAcknowledge={onAcknowledge}
                            isNew={false}
                          />
                        ))}
                    </>
                  )}
                </>
              )}
            </ScrollArea>
          </div>
        </>
      )}
    </>
  );
}
