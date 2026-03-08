import { useState, useCallback, useRef } from "react";
import {
  ChevronDown, ChevronRight, TrendingUp, Activity, AlertTriangle, Users,
  Pause, Play, RefreshCw, Eye
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Match, Market, RiskLevel,
  formatCurrency, exposurePct, INITIAL_MATCHES
} from "@/lib/mockData";
import { useSimulation } from "@/hooks/useSimulation";

// ─── Sub-components ───────────────────────────────────────────────────────────

function RiskBadge({ level }: { level: RiskLevel }) {
  const cls = level === "RED" ? "risk-red" : level === "AMBER" ? "risk-amber" : "risk-green";
  const dot = level === "RED" ? "bg-red-400" : level === "AMBER" ? "bg-amber-400" : "bg-emerald-400";
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-medium font-data ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot} ${level === "RED" ? "live-dot" : ""}`} />
      {level}
    </span>
  );
}

function ExposureBar({ pct, level }: { pct: number; level: RiskLevel }) {
  const fillCls = level === "RED" ? "exposure-bar-fill-red" : level === "AMBER" ? "exposure-bar-fill-amber" : "exposure-bar-fill-green";
  return (
    <div className="exposure-bar-track w-full">
      <div className={`h-full ${fillCls} transition-all duration-700`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function MarketRow({ market }: { market: Market }) {
  const pct = exposurePct(market.netExposure, market.maxNetExposure);
  const maxLiability = Math.max(...market.offers.map((o) => o.grossLiability));
  const totalStakes = market.offers.reduce((s, o) => s + o.totalStakes, 0);
  const totalBets = market.offers.reduce((s, o) => s + o.betCount, 0);

  return (
    <div className="pl-8 pr-4 py-2.5 border-t border-border bg-slate-50 hover:bg-slate-100 transition-colors">
      <div className="grid grid-cols-12 gap-3 items-center">
        <div className="col-span-3 flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-medium">{market.marketType}</span>
          {market.roundNumber && (
            <span className="text-[10px] text-muted-foreground/60">R{market.roundNumber}</span>
          )}
        </div>
        <div className="col-span-1 text-center">
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
            market.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" :
            market.status === "SUSPENDED" ? "bg-red-100 text-red-700" :
            "bg-muted text-muted-foreground"
          }`}>
            {market.status}
          </span>
        </div>
        <div className="col-span-2 font-data text-xs text-right">{formatCurrency(totalStakes)}</div>
        <div className="col-span-2 font-data text-xs text-right">{formatCurrency(maxLiability)}</div>
        <div className="col-span-2">
          <div className="flex items-center gap-2">
            <ExposureBar pct={pct} level={market.riskLevel} />
            <span className="font-data text-xs text-muted-foreground w-8 text-right">{pct}%</span>
          </div>
        </div>
        <div className="col-span-1 font-data text-xs text-right text-foreground/80">{formatCurrency(market.netExposure)}</div>
        <div className="col-span-1 text-right">
          <RiskBadge level={market.riskLevel} />
        </div>
      </div>

      {/* Offer breakdown */}
      <div className="mt-2 grid grid-cols-2 gap-2">
        {market.offers.map((offer) => {
          const offerPct = totalStakes > 0 ? Math.round((offer.totalStakes / totalStakes) * 100) : 0;
          return (
            <div key={offer.id} className="flex items-center justify-between bg-slate-100 rounded px-2.5 py-1.5">
              <span className="text-xs text-muted-foreground truncate max-w-[120px]">{offer.label}</span>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-data text-[11px] text-muted-foreground">{offer.betCount} bets</span>
                <span className="font-data text-[11px]">{formatCurrency(offer.totalStakes)}</span>
                <span className="font-data text-[11px] text-muted-foreground">@{offer.odds.toFixed(2)}</span>
                  <div className="w-12 exposure-bar-track">
                  <div className="h-full bg-blue-400" style={{ width: `${offerPct}%` }} />
                </div>
                <span className="font-data text-[10px] text-muted-foreground w-7 text-right">{offerPct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MatchRow({ match, onSuspend, expanded, onToggleExpand }: {
  match: Match;
  onSuspend: (matchId: string) => void;
  expanded: boolean;
  onToggleExpand: (id: string) => void;
}) {
  const pct = exposurePct(match.matchNetExposure, match.maxMatchExposure);

  return (
    <div className="border border-border rounded-lg overflow-hidden mb-3 transition-all duration-300 bg-white">
      {/* Match header row */}
      <div
        className="grid grid-cols-12 gap-3 items-center px-4 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors"
        onClick={() => onToggleExpand(match.id)}
      >
        {/* Expand icon + teams */}
        <div className="col-span-3 flex items-center gap-2.5">
          <span className="text-muted-foreground">
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">{match.teamA}</span>
              <span className="text-xs text-muted-foreground font-data">vs</span>
              <span className="text-sm font-semibold text-foreground">{match.teamB}</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5 truncate max-w-[220px]">{match.tournament}</div>
          </div>
        </div>

        {/* Status + round */}
        <div className="col-span-1 flex flex-col items-center gap-1">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot" />
            <span className="text-[10px] text-emerald-400 font-medium uppercase tracking-wider">Live</span>
          </div>
          <span className="font-data text-[11px] text-muted-foreground">R{match.currentRound}/{match.totalRounds}</span>
        </div>

        {/* Map score */}
        <div className="col-span-1 text-center">
          <span className="font-data text-sm font-medium">{match.mapScore}</span>
        </div>

        {/* Open markets */}
        <div className="col-span-1 text-center">
          <span className="font-data text-sm">{match.openMarkets}</span>
          <div className="text-[10px] text-muted-foreground">markets</div>
        </div>

        {/* Total bets */}
        <div className="col-span-1 text-center">
          <span className="font-data text-sm">{match.totalBets.toLocaleString()}</span>
          <div className="text-[10px] text-muted-foreground">bets</div>
        </div>

        {/* Exposure bar */}
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-data text-xs text-muted-foreground">{pct}%</span>
            <span className="font-data text-xs text-foreground/80">{formatCurrency(match.matchNetExposure)}</span>
          </div>
          <ExposureBar pct={pct} level={match.riskLevel} />
          <div className="text-[10px] text-muted-foreground mt-0.5">of {formatCurrency(match.maxMatchExposure)} limit</div>
        </div>

        {/* Net exposure */}
        <div className="col-span-1 text-right">
          <span className={`font-data text-sm font-medium ${
            match.riskLevel === "RED" ? "text-red-600" :
            match.riskLevel === "AMBER" ? "text-amber-600" : "text-emerald-600"
          }`}>{formatCurrency(match.matchNetExposure)}</span>
        </div>

        {/* Risk badge */}
        <div className="col-span-1 flex justify-center">
          <RiskBadge level={match.riskLevel} />
        </div>

        {/* Actions */}
        <div className="col-span-1 flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-red-600 hover:bg-red-100"
                onClick={() => onSuspend(match.id)}
              >
                <Pause size={12} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Suspend all markets</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-blue-600 hover:bg-blue-100">
                <Eye size={12} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>View match detail</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Expanded drill-down */}
      {expanded && (
        <div className="border-t border-border">
          {/* Column headers for markets */}
          <div className="grid grid-cols-12 gap-3 px-8 py-2 bg-slate-50">
            <div className="col-span-3 text-[10px] text-muted-foreground uppercase tracking-widest">Market</div>
            <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest">Status</div>
            <div className="col-span-2 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Stakes</div>
            <div className="col-span-2 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Max Liability</div>
            <div className="col-span-2 text-[10px] text-muted-foreground uppercase tracking-widest">Exposure %</div>
            <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Net Exp.</div>
            <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Risk</div>
          </div>

          {match.rounds.map((round) =>
            round.markets.map((market) => (
              <MarketRow key={market.id} market={market} />
            ))
          )}

          {/* Top player exposure */}
          <div className="px-8 py-2.5 border-t border-border bg-slate-50 flex items-center gap-2">
            <Users size={12} className="text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground">Highest single-player exposure:</span>
            <span className="font-data text-[11px] text-blue-600">{match.topPlayerExposure.username}</span>
            <span className="font-data text-[11px] text-foreground">{formatCurrency(match.topPlayerExposure.stake)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── KPI Strip ────────────────────────────────────────────────────────────────

function KpiCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return (
    <div className="bg-white border border-border rounded-lg px-4 py-3.5 shadow-sm">
      <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">{label}</div>
      <div className={`font-data text-xl font-medium ${accent || "text-foreground"}`}>{value}</div>
      {sub && <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ExposureDashboard({
  onNewAlert,
}: {
  onNewAlert?: (alert: import("@/lib/mockData").Alert) => void;
}) {
  const [matches, setMatches] = useState<Match[]>(() => JSON.parse(JSON.stringify(INITIAL_MATCHES)));
  const [paused, setPaused] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  // Stable order: sort once by initial exposure, never re-sort during live updates
  const matchOrderRef = useRef<string[]>(INITIAL_MATCHES.map((m) => m.id));

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const handleMatchesUpdate = useCallback((updater: (prev: Match[]) => Match[]) => {
    if (!pausedRef.current) {
      setMatches(updater);
      setLastUpdate(new Date());
    }
  }, []);

  const handleNewAlert = useCallback((alert: import("@/lib/mockData").Alert) => {
    if (!pausedRef.current && onNewAlert) onNewAlert(alert);
  }, [onNewAlert]);

  useSimulation({ onMatchesUpdate: handleMatchesUpdate, onNewAlert: handleNewAlert });

  const displayMatches = matches;

  const totalExposure = displayMatches.reduce((s, m) => s + m.matchNetExposure, 0);
  const totalBets = displayMatches.reduce((s, m) => s + m.totalBets, 0);
  const redCount = displayMatches.filter((m) => m.riskLevel === "RED").length;
  const liveCount = displayMatches.filter((m) => m.status === "LIVE").length;

  const handleSuspend = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? { ...m, rounds: m.rounds.map((r) => ({ ...r, markets: r.markets.map((mk) => ({ ...mk, status: "SUSPENDED" as const })) })) }
          : m
      )
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Live Exposure Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Real-time operator liability across all active CS:2 matches</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Activity size={12} className="text-emerald-400" />
            <span>Updated {lastUpdate.toLocaleTimeString()}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1.5"
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
            {paused ? "Resume" : "Pause"} Feed
          </Button>
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => setMatches(INITIAL_MATCHES)}>
            <RefreshCw size={12} />
            Reset
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <KpiCard label="Live Matches" value={String(liveCount)} sub="currently active" />
        <KpiCard
          label="Total Net Exposure"
          value={formatCurrency(totalExposure)}
          sub="across all live markets"
          accent={totalExposure > 600000 ? "text-red-400" : totalExposure > 300000 ? "text-amber-400" : "text-emerald-400"}
        />
        <KpiCard label="Total Bets Placed" value={totalBets.toLocaleString()} sub="all live matches" />
        <KpiCard
          label="Critical Markets"
          value={String(redCount)}
          sub="at RED risk level"
          accent={redCount > 0 ? "text-red-400" : "text-emerald-400"}
        />
      </div>

      {/* Table header */}
      <div className="grid grid-cols-12 gap-3 px-4 py-2 mb-1">
        <div className="col-span-3 text-[10px] text-muted-foreground uppercase tracking-widest">Match</div>
        <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-center">Status</div>
        <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-center">Score</div>
        <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-center">Markets</div>
        <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-center">Bets</div>
        <div className="col-span-2 text-[10px] text-muted-foreground uppercase tracking-widest">Exposure</div>
        <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Net Exp.</div>
        <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-center">Risk</div>
        <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Actions</div>
      </div>

      {/* Match rows */}
      <div className="flex-1 overflow-y-auto pr-1">
        {matchOrderRef.current
          .map((id) => displayMatches.find((m) => m.id === id))
          .filter(Boolean)
          .map((match) => (
            <MatchRow
              key={match!.id}
              match={match!}
              onSuspend={handleSuspend}
              expanded={expandedIds.has(match!.id)}
              onToggleExpand={(id) => setExpandedIds((prev) => {
                const next = new Set(prev);
                next.has(id) ? next.delete(id) : next.add(id);
                return next;
              })}
            />
          ))}

        {displayMatches.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
            <Activity size={32} className="mb-3" />
            <p className="text-sm">No live matches at this time</p>
          </div>
        )}
      </div>

      {/* Paused banner */}
      {paused && (
        <div className="mt-3 flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-300 rounded-lg text-amber-700 text-sm">
          <AlertTriangle size={14} />
          <span>Live feed paused — data is not updating</span>
          <button className="ml-auto text-xs underline" onClick={() => setPaused(false)}>Resume</button>
        </div>
      )}
    </div>
  );
}
