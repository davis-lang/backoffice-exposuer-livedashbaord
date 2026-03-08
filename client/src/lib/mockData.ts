// ─── Types ───────────────────────────────────────────────────────────────────

export type RiskLevel = "GREEN" | "AMBER" | "RED";

export interface BettingOffer {
  id: string;
  label: string;
  grossLiability: number; // cents
  totalStakes: number;    // cents
  betCount: number;
  odds: number;
}

export interface Market {
  id: string;
  marketType: string;
  roundNumber?: number;
  status: "ACTIVE" | "SUSPENDED" | "SETTLED";
  offers: BettingOffer[];
  netExposure: number;    // cents
  maxNetExposure: number; // cents
  riskLevel: RiskLevel;
  createdAt: string;
}

export interface RoundExposure {
  roundNumber: number;
  markets: Market[];
  totalNetExposure: number;
  riskLevel: RiskLevel;
}

export interface Match {
  id: string;
  teamA: string;
  teamB: string;
  tournament: string;
  mapScore: string;
  currentRound: number;
  totalRounds: number;
  status: "LIVE" | "UPCOMING" | "COMPLETED";
  matchNetExposure: number;    // cents
  maxMatchExposure: number;    // cents
  riskLevel: RiskLevel;
  openMarkets: number;
  totalBets: number;
  rounds: RoundExposure[];
  topPlayerExposure: { username: string; stake: number };
}

export interface Alert {
  id: string;
  type: "MARKET_SUSPENDED" | "EXPOSURE_BREACH" | "SUSPICIOUS_PATTERN" | "MATCH_EXPOSURE" | "LARGE_BET";
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  description: string;
  entityType: "market" | "match" | "user";
  entityId: string;
  matchId?: string;
  timestamp: string;
  acknowledged: boolean;
}

export interface PnLReport {
  matchId: string;
  teamA: string;
  teamB: string;
  tournament: string;
  settledAt: string;
  totalStakes: number;
  totalPayouts: number;
  grossMargin: number;
  marginPercent: number;
  byMarketType: {
    marketType: string;
    totalStakes: number;
    totalPayouts: number;
    grossMargin: number;
    betCount: number;
  }[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function getRiskLevel(netExposure: number, maxExposure: number): RiskLevel {
  const pct = netExposure / maxExposure;
  if (pct >= 0.80) return "RED";
  if (pct >= 0.50) return "AMBER";
  return "GREEN";
}

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatCurrencyFull(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function exposurePct(netExposure: number, maxExposure: number): number {
  return Math.min(100, Math.round((netExposure / maxExposure) * 100));
}

// ─── Initial Mock Data ────────────────────────────────────────────────────────

export const INITIAL_MATCHES: Match[] = [
  {
    id: "match-001",
    teamA: "Natus Vincere",
    teamB: "Team Vitality",
    tournament: "IEM Cologne 2025 — Grand Final",
    mapScore: "1 — 0",
    currentRound: 18,
    totalRounds: 30,
    status: "LIVE",
    matchNetExposure: 412000,
    maxMatchExposure: 500000,
    riskLevel: "RED",
    openMarkets: 6,
    totalBets: 1842,
    topPlayerExposure: { username: "player_x9k", stake: 48000 },
    rounds: [
      {
        roundNumber: 18,
        totalNetExposure: 87000,
        riskLevel: "RED",
        markets: [
          {
            id: "mkt-001-r18-rw",
            marketType: "Round Winner",
            roundNumber: 18,
            status: "ACTIVE",
            netExposure: 87000,
            maxNetExposure: 100000,
            riskLevel: "RED",
            offers: [
              { id: "o1", label: "Natus Vincere", grossLiability: 195000, totalStakes: 108000, betCount: 412, odds: 1.80 },
              { id: "o2", label: "Team Vitality", grossLiability: 126000, totalStakes: 90000, betCount: 318, odds: 2.10 },
            ],
            createdAt: new Date(Date.now() - 90000).toISOString(),
          },
          {
            id: "mkt-001-r18-fk",
            marketType: "First Kill",
            roundNumber: 18,
            status: "ACTIVE",
            netExposure: 34000,
            maxNetExposure: 80000,
            riskLevel: "AMBER",
            offers: [
              { id: "o3", label: "Natus Vincere", grossLiability: 98000, totalStakes: 64000, betCount: 287, odds: 1.53 },
              { id: "o4", label: "Team Vitality", grossLiability: 112000, totalStakes: 78000, betCount: 301, odds: 1.44 },
            ],
            createdAt: new Date(Date.now() - 90000).toISOString(),
          },
        ],
      },
      {
        roundNumber: 17,
        totalNetExposure: 0,
        riskLevel: "GREEN",
        markets: [
          {
            id: "mkt-001-r17-rw",
            marketType: "Round Winner",
            roundNumber: 17,
            status: "SETTLED",
            netExposure: 0,
            maxNetExposure: 100000,
            riskLevel: "GREEN",
            offers: [
              { id: "o5", label: "Natus Vincere", grossLiability: 0, totalStakes: 52000, betCount: 198, odds: 1.75 },
              { id: "o6", label: "Team Vitality", grossLiability: 0, totalStakes: 48000, betCount: 182, odds: 2.05 },
            ],
            createdAt: new Date(Date.now() - 210000).toISOString(),
          },
        ],
      },
    ],
  },
  {
    id: "match-002",
    teamA: "FaZe Clan",
    teamB: "G2 Esports",
    tournament: "BLAST Premier — Spring Finals",
    mapScore: "0 — 0",
    currentRound: 9,
    totalRounds: 30,
    status: "LIVE",
    matchNetExposure: 218000,
    maxMatchExposure: 500000,
    riskLevel: "AMBER",
    openMarkets: 5,
    totalBets: 934,
    topPlayerExposure: { username: "cs2_whale_77", stake: 22000 },
    rounds: [
      {
        roundNumber: 9,
        totalNetExposure: 52000,
        riskLevel: "AMBER",
        markets: [
          {
            id: "mkt-002-r9-rw",
            marketType: "Round Winner",
            roundNumber: 9,
            status: "ACTIVE",
            netExposure: 52000,
            maxNetExposure: 100000,
            riskLevel: "AMBER",
            offers: [
              { id: "o7", label: "FaZe Clan", grossLiability: 148000, totalStakes: 96000, betCount: 287, odds: 1.54 },
              { id: "o8", label: "G2 Esports", grossLiability: 104000, totalStakes: 72000, betCount: 201, odds: 1.44 },
            ],
            createdAt: new Date(Date.now() - 60000).toISOString(),
          },
          {
            id: "mkt-002-r9-bp",
            marketType: "Bomb Planted",
            roundNumber: 9,
            status: "ACTIVE",
            netExposure: 28000,
            maxNetExposure: 80000,
            riskLevel: "GREEN",
            offers: [
              { id: "o9", label: "Yes", grossLiability: 72000, totalStakes: 44000, betCount: 156, odds: 1.64 },
              { id: "o10", label: "No", grossLiability: 58000, totalStakes: 38000, betCount: 128, odds: 1.53 },
            ],
            createdAt: new Date(Date.now() - 60000).toISOString(),
          },
        ],
      },
    ],
  },
  {
    id: "match-003",
    teamA: "Team Liquid",
    teamB: "MOUZ",
    tournament: "ESL Pro League S21",
    mapScore: "0 — 0",
    currentRound: 3,
    totalRounds: 30,
    status: "LIVE",
    matchNetExposure: 48000,
    maxMatchExposure: 500000,
    riskLevel: "GREEN",
    openMarkets: 4,
    totalBets: 312,
    topPlayerExposure: { username: "liquidfan_88", stake: 8000 },
    rounds: [
      {
        roundNumber: 3,
        totalNetExposure: 18000,
        riskLevel: "GREEN",
        markets: [
          {
            id: "mkt-003-r3-rw",
            marketType: "Round Winner",
            roundNumber: 3,
            status: "ACTIVE",
            netExposure: 18000,
            maxNetExposure: 100000,
            riskLevel: "GREEN",
            offers: [
              { id: "o11", label: "Team Liquid", grossLiability: 42000, totalStakes: 24000, betCount: 88, odds: 1.75 },
              { id: "o12", label: "MOUZ", grossLiability: 38000, totalStakes: 22000, betCount: 76, odds: 1.73 },
            ],
            createdAt: new Date(Date.now() - 30000).toISOString(),
          },
        ],
      },
    ],
  },
];

export const INITIAL_ALERTS: Alert[] = [
  {
    id: "alert-001",
    type: "EXPOSURE_BREACH",
    severity: "CRITICAL",
    title: "Match Exposure Critical",
    description: "NaVi vs Vitality match exposure has reached 82% of the $5,000 limit.",
    entityType: "match",
    entityId: "match-001",
    matchId: "match-001",
    timestamp: new Date(Date.now() - 45000).toISOString(),
    acknowledged: false,
  },
  {
    id: "alert-002",
    type: "MARKET_SUSPENDED",
    severity: "WARNING",
    title: "Market Auto-Suspended",
    description: "Round 18 Winner market (NaVi vs Vitality) suspended — exposure limit reached.",
    entityType: "market",
    entityId: "mkt-001-r18-rw",
    matchId: "match-001",
    timestamp: new Date(Date.now() - 120000).toISOString(),
    acknowledged: false,
  },
  {
    id: "alert-003",
    type: "LARGE_BET",
    severity: "WARNING",
    title: "Large Single Bet Detected",
    description: "User player_x9k placed a $480 bet on NaVi Round Winner — 340% above average.",
    entityType: "user",
    entityId: "player_x9k",
    matchId: "match-001",
    timestamp: new Date(Date.now() - 180000).toISOString(),
    acknowledged: false,
  },
  {
    id: "alert-004",
    type: "SUSPICIOUS_PATTERN",
    severity: "INFO",
    title: "High Frequency Betting",
    description: "User cs2_whale_77 placed 14 bets in the last 2 minutes on FaZe vs G2.",
    entityType: "user",
    entityId: "cs2_whale_77",
    matchId: "match-002",
    timestamp: new Date(Date.now() - 300000).toISOString(),
    acknowledged: true,
  },
  {
    id: "alert-005",
    type: "MATCH_EXPOSURE",
    severity: "WARNING",
    title: "Match Exposure Threshold",
    description: "FaZe vs G2 match exposure crossed 50% of the configured limit.",
    entityType: "match",
    entityId: "match-002",
    matchId: "match-002",
    timestamp: new Date(Date.now() - 420000).toISOString(),
    acknowledged: true,
  },
];

export const INITIAL_PNL_REPORTS: PnLReport[] = [
  {
    matchId: "hist-001",
    teamA: "Cloud9",
    teamB: "Astralis",
    tournament: "IEM Katowice 2025",
    settledAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    totalStakes: 1240000,
    totalPayouts: 1108000,
    grossMargin: 132000,
    marginPercent: 10.65,
    byMarketType: [
      { marketType: "Round Winner", totalStakes: 520000, totalPayouts: 462000, grossMargin: 58000, betCount: 1842 },
      { marketType: "First Kill", totalStakes: 280000, totalPayouts: 251000, grossMargin: 29000, betCount: 987 },
      { marketType: "Bomb Planted", totalStakes: 180000, totalPayouts: 163000, grossMargin: 17000, betCount: 634 },
      { marketType: "Bomb Defused", totalStakes: 90000, totalPayouts: 82000, grossMargin: 8000, betCount: 312 },
      { marketType: "Pistol Round Winner", totalStakes: 80000, totalPayouts: 72000, grossMargin: 8000, betCount: 287 },
      { marketType: "Map Winner", totalStakes: 70000, totalPayouts: 60000, grossMargin: 10000, betCount: 201 },
      { marketType: "Match Winner", totalStakes: 20000, totalPayouts: 18000, grossMargin: 2000, betCount: 88 },
    ],
  },
  {
    matchId: "hist-002",
    teamA: "Heroic",
    teamB: "ENCE",
    tournament: "BLAST Premier — Spring Finals",
    settledAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    totalStakes: 680000,
    totalPayouts: 724000,
    grossMargin: -44000,
    marginPercent: -6.47,
    byMarketType: [
      { marketType: "Round Winner", totalStakes: 310000, totalPayouts: 338000, grossMargin: -28000, betCount: 1102 },
      { marketType: "First Kill", totalStakes: 140000, totalPayouts: 148000, grossMargin: -8000, betCount: 487 },
      { marketType: "Bomb Planted", totalStakes: 90000, totalPayouts: 96000, grossMargin: -6000, betCount: 312 },
      { marketType: "Bomb Defused", totalStakes: 50000, totalPayouts: 52000, grossMargin: -2000, betCount: 178 },
      { marketType: "Pistol Round Winner", totalStakes: 48000, totalPayouts: 48000, grossMargin: 0, betCount: 167 },
      { marketType: "Map Winner", totalStakes: 30000, totalPayouts: 30000, grossMargin: 0, betCount: 98 },
      { marketType: "Match Winner", totalStakes: 12000, totalPayouts: 12000, grossMargin: 0, betCount: 42 },
    ],
  },
  {
    matchId: "hist-003",
    teamA: "Natus Vincere",
    teamB: "FaZe Clan",
    tournament: "ESL Pro League S21",
    settledAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    totalStakes: 2180000,
    totalPayouts: 1942000,
    grossMargin: 238000,
    marginPercent: 10.92,
    byMarketType: [
      { marketType: "Round Winner", totalStakes: 920000, totalPayouts: 812000, grossMargin: 108000, betCount: 3241 },
      { marketType: "First Kill", totalStakes: 480000, totalPayouts: 428000, grossMargin: 52000, betCount: 1687 },
      { marketType: "Bomb Planted", totalStakes: 320000, totalPayouts: 288000, grossMargin: 32000, betCount: 1124 },
      { marketType: "Bomb Defused", totalStakes: 180000, totalPayouts: 162000, grossMargin: 18000, betCount: 634 },
      { marketType: "Pistol Round Winner", totalStakes: 140000, totalPayouts: 126000, grossMargin: 14000, betCount: 492 },
      { marketType: "Map Winner", totalStakes: 100000, totalPayouts: 90000, grossMargin: 10000, betCount: 352 },
      { marketType: "Match Winner", totalStakes: 40000, totalPayouts: 36000, grossMargin: 4000, betCount: 142 },
    ],
  },
  {
    matchId: "hist-004",
    teamA: "G2 Esports",
    teamB: "Team Vitality",
    tournament: "IEM Cologne 2025",
    settledAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    totalStakes: 1560000,
    totalPayouts: 1404000,
    grossMargin: 156000,
    marginPercent: 10.00,
    byMarketType: [
      { marketType: "Round Winner", totalStakes: 680000, totalPayouts: 612000, grossMargin: 68000, betCount: 2412 },
      { marketType: "First Kill", totalStakes: 340000, totalPayouts: 306000, grossMargin: 34000, betCount: 1198 },
      { marketType: "Bomb Planted", totalStakes: 220000, totalPayouts: 198000, grossMargin: 22000, betCount: 778 },
      { marketType: "Bomb Defused", totalStakes: 120000, totalPayouts: 108000, grossMargin: 12000, betCount: 424 },
      { marketType: "Pistol Round Winner", totalStakes: 100000, totalPayouts: 90000, grossMargin: 10000, betCount: 352 },
      { marketType: "Map Winner", totalStakes: 70000, totalPayouts: 63000, grossMargin: 7000, betCount: 248 },
      { marketType: "Match Winner", totalStakes: 30000, totalPayouts: 27000, grossMargin: 3000, betCount: 106 },
    ],
  },
  {
    matchId: "hist-005",
    teamA: "Team Liquid",
    teamB: "Cloud9",
    tournament: "BLAST Premier — Spring Finals",
    settledAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    totalStakes: 890000,
    totalPayouts: 812000,
    grossMargin: 78000,
    marginPercent: 8.76,
    byMarketType: [
      { marketType: "Round Winner", totalStakes: 380000, totalPayouts: 346000, grossMargin: 34000, betCount: 1342 },
      { marketType: "First Kill", totalStakes: 190000, totalPayouts: 174000, grossMargin: 16000, betCount: 672 },
      { marketType: "Bomb Planted", totalStakes: 130000, totalPayouts: 118000, grossMargin: 12000, betCount: 458 },
      { marketType: "Bomb Defused", totalStakes: 70000, totalPayouts: 64000, grossMargin: 6000, betCount: 248 },
      { marketType: "Pistol Round Winner", totalStakes: 60000, totalPayouts: 56000, grossMargin: 4000, betCount: 212 },
      { marketType: "Map Winner", totalStakes: 40000, totalPayouts: 36000, grossMargin: 4000, betCount: 142 },
      { marketType: "Match Winner", totalStakes: 20000, totalPayouts: 18000, grossMargin: 2000, betCount: 70 },
    ],
  },
];
