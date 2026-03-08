import { useState, useMemo } from "react";
import { Download, ChevronDown, ChevronRight, TrendingUp, TrendingDown, DollarSign, BarChart3, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { INITIAL_PNL_REPORTS, PnLReport, formatCurrency, formatCurrencyFull } from "@/lib/mockData";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function MarginBadge({ pct }: { pct: number }) {
  const positive = pct >= 0;
  return (
    <span className={`inline-flex items-center gap-1 font-data text-xs font-medium px-2 py-0.5 rounded ${
      positive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
    }`}>
      {positive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {positive ? "+" : ""}{pct.toFixed(2)}%
    </span>
  );
}

// ─── Market Type Chart ────────────────────────────────────────────────────────

const MARKET_COLORS: Record<string, string> = {
  "Round Winner": "#3b82f6",
  "First Kill": "#8b5cf6",
  "Bomb Planted": "#f59e0b",
  "Bomb Defused": "#ef4444",
  "Pistol Round Winner": "#10b981",
  "Map Winner": "#06b6d4",
  "Match Winner": "#f97316",
};

function MarketTypeChart({ data }: { data: PnLReport["byMarketType"] }) {
  const chartData = data.map((d) => ({
    name: d.marketType.replace(" Winner", "").replace("Bomb ", "B."),
    margin: Math.round(d.grossMargin / 100),
    stakes: Math.round(d.totalStakes / 100),
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10, fill: "rgba(0,0,0,0.45)", fontFamily: "DM Mono" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "rgba(0,0,0,0.45)", fontFamily: "DM Mono" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `$${v}`}
        />
        <Tooltip
          contentStyle={{
            background: "#ffffff",
            border: "1px solid rgba(0,0,0,0.12)",
            borderRadius: "6px",
            fontSize: "11px",
            fontFamily: "DM Mono",
          }}
          labelStyle={{ color: "rgba(0,0,0,0.7)", marginBottom: "4px" }}
          formatter={(value: number) => [`$${value.toLocaleString()}`, "Gross Margin"]}
        />
        <Bar dataKey="margin" radius={[3, 3, 0, 0]}>
          {chartData.map((entry, index) => (
            <Cell
              key={index}
              fill={entry.margin >= 0 ? "oklch(0.45 0.18 160)" : "oklch(0.50 0.22 25)"}
              fillOpacity={1}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Match Row ────────────────────────────────────────────────────────────────

function MatchPnLRow({ report }: { report: PnLReport }) {
  const [expanded, setExpanded] = useState(false);
  const isProfit = report.grossMargin >= 0;

  return (
    <div className="border border-border rounded-lg overflow-hidden mb-3 bg-white">
      {/* Summary row */}
      <div
        className="grid grid-cols-12 gap-3 items-center px-4 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="col-span-4 flex items-center gap-2.5">
          <span className="text-muted-foreground">
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">{report.teamA}</span>
              <span className="text-xs text-muted-foreground font-data">vs</span>
              <span className="text-sm font-semibold">{report.teamB}</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{report.tournament}</div>
          </div>
        </div>

        <div className="col-span-2 flex items-center gap-1.5 text-muted-foreground">
          <Calendar size={11} />
          <span className="font-data text-xs">{formatDate(report.settledAt)}</span>
        </div>

        <div className="col-span-2 text-right">
          <span className="font-data text-sm">{formatCurrency(report.totalStakes)}</span>
          <div className="text-[10px] text-muted-foreground">total stakes</div>
        </div>

        <div className="col-span-2 text-right">
          <span className="font-data text-sm">{formatCurrency(report.totalPayouts)}</span>
          <div className="text-[10px] text-muted-foreground">total payouts</div>
        </div>

        <div className="col-span-1 text-right">
          <span className={`font-data text-sm font-semibold ${isProfit ? "text-emerald-600" : "text-red-600"}`}>
            {isProfit ? "+" : ""}{formatCurrency(report.grossMargin)}
          </span>
        </div>

        <div className="col-span-1 flex justify-end">
          <MarginBadge pct={report.marginPercent} />
        </div>
      </div>

      {/* Expanded breakdown */}
      {expanded && (
        <div className="border-t border-border">
          <div className="grid grid-cols-2 gap-0">
            {/* Table breakdown */}
            <div className="border-r border-border">
              <div className="grid grid-cols-5 gap-2 px-6 py-2 bg-slate-50">
                <div className="col-span-2 text-[10px] text-muted-foreground uppercase tracking-widest">Market Type</div>
                <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Stakes</div>
                <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Payouts</div>
                <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Margin</div>
              </div>
              {report.byMarketType.map((row) => {
                const rowProfit = row.grossMargin >= 0;
                return (
                  <div key={row.marketType} className="grid grid-cols-5 gap-2 px-6 py-2.5 border-t border-border hover:bg-slate-50">
                    <div className="col-span-2 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: MARKET_COLORS[row.marketType] || "#6b7280" }} />
                      <span className="text-xs text-foreground">{row.marketType}</span>
                      <span className="font-data text-[10px] text-muted-foreground">{row.betCount} bets</span>
                    </div>
                    <div className="col-span-1 font-data text-xs text-right">{formatCurrency(row.totalStakes)}</div>
                    <div className="col-span-1 font-data text-xs text-right">{formatCurrency(row.totalPayouts)}</div>
                    <div className={`col-span-1 font-data text-xs text-right font-medium ${rowProfit ? "text-emerald-600" : "text-red-600"}`}>
                      {rowProfit ? "+" : ""}{formatCurrency(row.grossMargin)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Chart */}
            <div className="px-6 py-4">
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-3">Gross Margin by Market Type</div>
              <MarketTypeChart data={report.byMarketType} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CSV Export ───────────────────────────────────────────────────────────────

function exportCSV(reports: PnLReport[]) {
  const rows: string[] = [
    "Match,Tournament,Date,Market Type,Bets,Total Stakes,Total Payouts,Gross Margin,Margin %",
  ];
  for (const r of reports) {
    for (const m of r.byMarketType) {
      const marginPct = r.totalStakes > 0 ? ((m.grossMargin / m.totalStakes) * 100).toFixed(2) : "0.00";
      rows.push(
        [
          `"${r.teamA} vs ${r.teamB}"`,
          `"${r.tournament}"`,
          formatDate(r.settledAt),
          `"${m.marketType}"`,
          m.betCount,
          (m.totalStakes / 100).toFixed(2),
          (m.totalPayouts / 100).toFixed(2),
          (m.grossMargin / 100).toFixed(2),
          marginPct,
        ].join(",")
      );
    }
  }
  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `killshot-pnl-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PnLReportPage() {
  const [dateFilter, setDateFilter] = useState("all");
  const reports = INITIAL_PNL_REPORTS;

  const filtered = useMemo(() => {
    const now = Date.now();
    return reports.filter((r) => {
      const age = now - new Date(r.settledAt).getTime();
      if (dateFilter === "today") return age < 86400000;
      if (dateFilter === "week") return age < 86400000 * 7;
      if (dateFilter === "month") return age < 86400000 * 30;
      return true;
    });
  }, [reports, dateFilter]);

  const totals = useMemo(() => ({
    stakes: filtered.reduce((s, r) => s + r.totalStakes, 0),
    payouts: filtered.reduce((s, r) => s + r.totalPayouts, 0),
    margin: filtered.reduce((s, r) => s + r.grossMargin, 0),
    matches: filtered.length,
  }), [filtered]);

  const overallMarginPct = totals.stakes > 0 ? (totals.margin / totals.stakes) * 100 : 0;

  // Aggregate by market type across all filtered matches
  const byMarketType = useMemo(() => {
    const map: Record<string, { totalStakes: number; totalPayouts: number; grossMargin: number; betCount: number }> = {};
    for (const r of filtered) {
      for (const m of r.byMarketType) {
        if (!map[m.marketType]) map[m.marketType] = { totalStakes: 0, totalPayouts: 0, grossMargin: 0, betCount: 0 };
        map[m.marketType].totalStakes += m.totalStakes;
        map[m.marketType].totalPayouts += m.totalPayouts;
        map[m.marketType].grossMargin += m.grossMargin;
        map[m.marketType].betCount += m.betCount;
      }
    }
    return Object.entries(map).map(([marketType, data]) => ({ marketType, ...data }));
  }, [filtered]);

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Match P&L Reports</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Post-match profit & loss breakdown by market type</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="h-8 w-36 text-xs bg-background border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">Last 7 days</SelectItem>
              <SelectItem value="month">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1.5"
            onClick={() => exportCSV(filtered)}
          >
            <Download size={12} />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="bg-white border border-border rounded-lg px-4 py-3.5 shadow-sm">
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Matches Settled</div>
          <div className="font-data text-xl font-medium">{totals.matches}</div>
        </div>
        <div className="bg-white border border-border rounded-lg px-4 py-3.5 shadow-sm">
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Total Stakes</div>
          <div className="font-data text-xl font-medium">{formatCurrency(totals.stakes)}</div>
        </div>
        <div className="bg-white border border-border rounded-lg px-4 py-3.5 shadow-sm">
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Total Payouts</div>
          <div className="font-data text-xl font-medium">{formatCurrency(totals.payouts)}</div>
        </div>
        <div className="bg-white border border-border rounded-lg px-4 py-3.5 shadow-sm">
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Gross Margin (GGR)</div>
          <div className={`font-data text-xl font-medium ${totals.margin >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            {totals.margin >= 0 ? "+" : ""}{formatCurrency(totals.margin)}
          </div>
          <div className="mt-1">
            <MarginBadge pct={overallMarginPct} />
          </div>
        </div>
      </div>

      {/* Aggregate market type chart */}
      <div className="bg-white border border-border rounded-lg px-5 py-4 mb-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm font-semibold">Margin by Market Type</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Aggregated across {totals.matches} settled matches</div>
          </div>
          <BarChart3 size={16} className="text-muted-foreground" />
        </div>
        <div className="grid grid-cols-2 gap-6">
          <MarketTypeChart data={byMarketType} />
          <div className="flex flex-col justify-center gap-2">
            {byMarketType
              .sort((a, b) => b.grossMargin - a.grossMargin)
              .map((row) => {
                const pct = totals.margin !== 0 ? Math.abs((row.grossMargin / totals.margin) * 100) : 0;
                const isProfit = row.grossMargin >= 0;
                return (
                  <div key={row.marketType} className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: MARKET_COLORS[row.marketType] || "#6b7280" }} />
                    <span className="text-xs text-muted-foreground flex-1 truncate">{row.marketType}</span>
                    <span className={`font-data text-xs font-medium ${isProfit ? "text-emerald-600" : "text-red-600"}`}>
                      {isProfit ? "+" : ""}{formatCurrency(row.grossMargin)}
                    </span>
                    <div className="w-16 exposure-bar-track">
                      <div
                        className={`h-full ${isProfit ? "exposure-bar-fill-green" : "exposure-bar-fill-red"}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Match table header */}
      <div className="grid grid-cols-12 gap-3 px-4 py-2 mb-1">
        <div className="col-span-4 text-[10px] text-muted-foreground uppercase tracking-widest">Match</div>
        <div className="col-span-2 text-[10px] text-muted-foreground uppercase tracking-widest">Date</div>
        <div className="col-span-2 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Stakes</div>
        <div className="col-span-2 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Payouts</div>
        <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-right">GGR</div>
        <div className="col-span-1 text-[10px] text-muted-foreground uppercase tracking-widest text-right">Margin</div>
      </div>

      {/* Match rows */}
      <div className="flex-1 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
            <DollarSign size={32} className="mb-3" />
            <p className="text-sm">No settled matches in this period</p>
          </div>
        ) : (
          filtered
            .sort((a, b) => new Date(b.settledAt).getTime() - new Date(a.settledAt).getTime())
            .map((report) => <MatchPnLRow key={report.matchId} report={report} />)
        )}
      </div>
    </div>
  );
}
