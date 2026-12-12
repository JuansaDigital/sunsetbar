import type {
  Member,
  MemberLevelDefinition,
  RewardRule,
} from "./db";

export type { MemberLevelDefinition };

export const MEMBER_LEVELS: MemberLevelDefinition[] = [
  {
    id: "bronce",
    name: "Bronce",
    minVisits: 0,
    minSpend: 0,
    description: "Nivel inicial al registrarte en el Club Sunset.",
    color: "text-orange-300 border-orange-500/40 bg-orange-500/10",
  },
  {
    id: "plata",
    name: "Plata",
    minVisits: 4,
    minSpend: 200000,
    description: "Al completar 4 visitas o $200.000 COP acumulados.",
    color: "text-zinc-200 border-zinc-400/40 bg-zinc-400/10",
  },
  {
    id: "oro",
    name: "Oro VIP",
    minVisits: 8,
    minSpend: 500000,
    description: "Al completar 8 visitas o $500.000 COP acumulados.",
    color: "text-amber-300 border-amber-400/40 bg-amber-400/10",
  },
  {
    id: "legend",
    name: "Sunset Legend",
    minVisits: 15,
    minSpend: 1000000,
    description: "Nivel máximo: 15 visitas o $1.000.000 COP acumulados.",
    color: "text-rose-400 border-rose-500/40 bg-rose-500/10",
  },
];

const DEFAULT_MEMBER_LEVELS = MEMBER_LEVELS;

export function normalizeWhatsapp(input: string): string {
  const digits = input.replace(/\D/g, "");
  // If Colombian 10-digit mobile starting with 3, prefix 57
  if (digits.length === 10 && digits.startsWith("3")) {
    return `57${digits}`;
  }
  return digits;
}

export function formatWhatsappDisplay(normalized: string): string {
  if (normalized.length === 12 && normalized.startsWith("57")) {
    const local = normalized.slice(2);
    return `+57 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  return `+${normalized}`;
}

export function formatCop(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export interface ComputedRewardStatus {
  rule: RewardRule;
  currentValue: number;
  targetValue: number;
  timesEarned: number;
  timesRedeemed: number;
  availableToRedeem: number;
  alreadyClaimedOnce: boolean;
  progressPercent: number;
  remainingForNext: number;
}

export interface NextLevelInfo {
  name: string;
  visitsRemaining: number;
  spendRemaining: number;
}

export interface MemberSummary {
  id: string;
  name: string;
  whatsapp: string;
  nickname?: string;
  createdAt: string;
  visitCount: number;
  totalSpent: number;
  level: MemberLevelDefinition;
  nextLevel: NextLevelInfo | null;
  rewardsStatus: ComputedRewardStatus[];
  availableRewardsCount: number;
  visits: Member["visits"];
  redemptions: Member["redemptions"];
}

function sortLevels(levels: MemberLevelDefinition[]): MemberLevelDefinition[] {
  const list = levels.length > 0 ? levels : DEFAULT_MEMBER_LEVELS;
  return [...list].sort(
    (a, b) => a.minVisits - b.minVisits || a.minSpend - b.minSpend
  );
}

export function getMemberLevel(
  visitCount: number,
  totalSpent: number,
  levels: MemberLevelDefinition[] = DEFAULT_MEMBER_LEVELS
): MemberLevelDefinition {
  const sorted = sortLevels(levels);
  for (let i = sorted.length - 1; i >= 0; i--) {
    const lvl = sorted[i];
    if (visitCount >= lvl.minVisits || totalSpent >= lvl.minSpend) {
      return lvl;
    }
  }
  return sorted[0];
}

export function getNextLevelInfo(
  visitCount: number,
  totalSpent: number,
  levels: MemberLevelDefinition[] = DEFAULT_MEMBER_LEVELS
): NextLevelInfo | null {
  const sorted = sortLevels(levels);
  const current = getMemberLevel(visitCount, totalSpent, sorted);
  const idx = sorted.findIndex((l) => l.id === current.id);
  const next = sorted[idx + 1];
  if (!next) return null;
  return {
    name: next.name,
    visitsRemaining: Math.max(0, next.minVisits - visitCount),
    spendRemaining: Math.max(0, next.minSpend - totalSpent),
  };
}

export function computeMemberSummary(
  member: Member,
  rewards: RewardRule[],
  levels: MemberLevelDefinition[] = DEFAULT_MEMBER_LEVELS
): MemberSummary {
  const visitCount = member.visits.length;
  const totalSpent = member.visits.reduce((sum, v) => sum + (Number(v.amount) || 0), 0);

  const rewardsStatus: ComputedRewardStatus[] = rewards
    .filter((r) => r.active && r.threshold > 0)
    .map((rule) => {
      const isRepeatable = rule.repeatable !== false;
      const currentValue = rule.type === "visits" ? visitCount : totalSpent;
      const timesEarned = isRepeatable
        ? Math.floor(currentValue / rule.threshold)
        : currentValue >= rule.threshold
        ? 1
        : 0;
      const timesRedeemed = member.redemptions.filter((rd) => rd.rewardId === rule.id).length;
      const availableToRedeem = Math.max(0, timesEarned - timesRedeemed);
      const alreadyClaimedOnce = !isRepeatable && timesRedeemed >= 1;

      let progressPercent = 0;
      let remainingForNext = 0;
      if (alreadyClaimedOnce || availableToRedeem > 0) {
        progressPercent = 100;
        remainingForNext = 0;
      } else if (isRepeatable) {
        const remainder = currentValue % rule.threshold;
        progressPercent = Math.min(100, Math.round((remainder / rule.threshold) * 100));
        remainingForNext = Math.max(0, rule.threshold - remainder);
      } else {
        progressPercent = Math.min(100, Math.round((currentValue / rule.threshold) * 100));
        remainingForNext = Math.max(0, rule.threshold - currentValue);
      }

      return {
        rule,
        currentValue,
        targetValue: rule.threshold,
        timesEarned,
        timesRedeemed,
        availableToRedeem,
        alreadyClaimedOnce,
        progressPercent,
        remainingForNext,
      };
    });

  const availableRewardsCount = rewardsStatus.reduce(
    (sum, r) => sum + r.availableToRedeem,
    0
  );

  return {
    id: member.id,
    name: member.name,
    whatsapp: member.whatsapp,
    nickname: member.nickname,
    createdAt: member.createdAt,
    visitCount,
    totalSpent,
    level: getMemberLevel(visitCount, totalSpent, levels),
    nextLevel: getNextLevelInfo(visitCount, totalSpent, levels),
    rewardsStatus,
    availableRewardsCount,
    visits: [...member.visits].sort((a, b) => b.date.localeCompare(a.date)),
    redemptions: [...member.redemptions].sort((a, b) => b.date.localeCompare(a.date)),
  };
}
