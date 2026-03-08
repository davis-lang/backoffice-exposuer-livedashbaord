import { useEffect, useRef, useCallback } from "react";
import { Match, Alert, getRiskLevel, INITIAL_ALERTS } from "@/lib/mockData";

type SimulationCallbacks = {
  onMatchesUpdate: (updater: (prev: Match[]) => Match[]) => void;
  onNewAlert: (alert: Alert) => void;
};

const ALERT_TEMPLATES = [
  {
    type: "MARKET_SUSPENDED" as const,
    severity: "WARNING" as const,
    title: "Market Auto-Suspended",
    description: (matchName: string) => `Round Winner market (${matchName}) suspended — exposure limit reached.`,
    entityType: "market" as const,
  },
  {
    type: "EXPOSURE_BREACH" as const,
    severity: "CRITICAL" as const,
    title: "Exposure Threshold Breach",
    description: (matchName: string) => `${matchName} market exposure exceeded 80% of configured limit.`,
    entityType: "match" as const,
  },
  {
    type: "LARGE_BET" as const,
    severity: "WARNING" as const,
    title: "Large Bet Detected",
    description: (_matchName: string) => `User placed a bet 280% above their historical average stake.`,
    entityType: "user" as const,
  },
  {
    type: "SUSPICIOUS_PATTERN" as const,
    severity: "INFO" as const,
    title: "High Frequency Betting",
    description: (matchName: string) => `User placed 12 bets in 90 seconds on ${matchName}.`,
    entityType: "user" as const,
  },
];

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Fluctuate a value by ±maxPct%, clamped between min and max
function fluctuate(value: number, maxPct: number, min: number, max: number): number {
  const delta = value * maxPct * (Math.random() * 2 - 1);
  return Math.max(min, Math.min(max, Math.round(value + delta)));
}

export function useSimulation(callbacks: SimulationCallbacks) {
  const alertCountRef = useRef(INITIAL_ALERTS.length);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { onMatchesUpdate, onNewAlert } = callbacks;

  const tick = useCallback(() => {
    onMatchesUpdate((prevMatches) => {
      const updatedMatches = prevMatches.map((match) => {
        if (match.status !== "LIVE") return match;

        // Advance round occasionally
        const advanceRound = Math.random() < 0.03 && match.currentRound < match.totalRounds;
        const newRound = advanceRound ? match.currentRound + 1 : match.currentRound;

        // Update each round's markets
        const updatedRounds = match.rounds.map((round) => {
          const updatedMarkets = round.markets.map((market) => {
            if (market.status !== "ACTIVE") return market;

            // Fluctuate net exposure realistically (±6% per tick, clamped to 20%..95% of max)
            const floorExposure = Math.round(market.maxNetExposure * 0.20);
            const ceilExposure = Math.round(market.maxNetExposure * 0.95);
            const newNetExposure = fluctuate(
              market.netExposure,
              0.06,
              floorExposure,
              ceilExposure
            );
            const newRisk = getRiskLevel(newNetExposure, market.maxNetExposure);

            // Update bet counts and stakes
            const updatedOffers = market.offers.map((offer) => ({
              ...offer,
              betCount: offer.betCount + randomBetween(0, 5),
              totalStakes: offer.totalStakes + randomBetween(500, 4000),
            }));

            return { ...market, offers: updatedOffers, netExposure: newNetExposure, riskLevel: newRisk };
          });

          // Only count ACTIVE markets for round exposure (settled = 0 by definition)
          const roundNetExposure = updatedMarkets
            .filter((m) => m.status === "ACTIVE")
            .reduce((s, m) => s + m.netExposure, 0);
          const roundRisk = getRiskLevel(roundNetExposure, 200000);

          return {
            ...round,
            roundNumber: advanceRound && round.roundNumber === match.currentRound ? newRound : round.roundNumber,
            markets: updatedMarkets,
            totalNetExposure: roundNetExposure,
            riskLevel: roundRisk,
          };
        });

        const matchNetExposure = updatedRounds.reduce((s, r) => s + r.totalNetExposure, 0);
        const matchRisk = getRiskLevel(matchNetExposure, match.maxMatchExposure);
        const totalBets = match.totalBets + randomBetween(0, 8);

        return {
          ...match,
          currentRound: newRound,
          rounds: updatedRounds,
          matchNetExposure,
          riskLevel: matchRisk,
          totalBets,
        };
      });

      // Occasionally fire a new alert
      if (Math.random() < 0.06) {
        const liveMatches = updatedMatches.filter((m) => m.status === "LIVE");
        if (liveMatches.length > 0) {
          const match = liveMatches[randomBetween(0, liveMatches.length - 1)];
          const template = ALERT_TEMPLATES[randomBetween(0, ALERT_TEMPLATES.length - 1)];
          const matchName = `${match.teamA} vs ${match.teamB}`;
          alertCountRef.current += 1;

          const newAlert: Alert = {
            id: `alert-live-${alertCountRef.current}`,
            type: template.type,
            severity: template.severity,
            title: template.title,
            description: template.description(matchName),
            entityType: template.entityType,
            entityId: template.entityType === "user" ? `user_${randomBetween(1000, 9999)}` : match.id,
            matchId: match.id,
            timestamp: new Date().toISOString(),
            acknowledged: false,
          };

          setTimeout(() => onNewAlert(newAlert), 0);
        }
      }

      return updatedMatches;
    });
  }, [onMatchesUpdate, onNewAlert]);

  useEffect(() => {
    intervalRef.current = setInterval(tick, 2500);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [tick]);
}
