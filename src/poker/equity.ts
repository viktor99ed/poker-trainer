import { RANK_ORDER, handLabel, sortCardsHighFirst } from './cards'
import type { Card, Rank } from './types'

/** Approximate preflop equity vs 1 random opponent for common hand classes. */
export const EQUITY_VS_ONE: Record<string, number> = {
  AA: 0.85,
  KK: 0.82,
  QQ: 0.8,
  JJ: 0.77,
  TT: 0.75,
  '99': 0.72,
  '88': 0.69,
  '77': 0.66,
  '66': 0.63,
  '55': 0.6,
  '44': 0.57,
  '33': 0.54,
  '22': 0.5,
  AKs: 0.67,
  AKo: 0.65,
  AQs: 0.66,
  AQo: 0.64,
  AJs: 0.65,
  AJo: 0.62,
  ATs: 0.64,
  ATo: 0.61,
  A9s: 0.61,
  A9o: 0.58,
  A8s: 0.6,
  A8o: 0.56,
  A7s: 0.59,
  A7o: 0.55,
  A6s: 0.58,
  A6o: 0.54,
  A5s: 0.59,
  A5o: 0.54,
  A4s: 0.58,
  A4o: 0.53,
  A3s: 0.57,
  A3o: 0.53,
  A2s: 0.57,
  A2o: 0.52,
  KQs: 0.63,
  KQo: 0.6,
  KJs: 0.62,
  KJo: 0.59,
  KTs: 0.61,
  KTo: 0.58,
  K9s: 0.59,
  K9o: 0.55,
  QJs: 0.6,
  QJo: 0.57,
  QTs: 0.59,
  QTo: 0.56,
  JTs: 0.59,
  JTo: 0.56,
  T9s: 0.57,
  T9o: 0.53,
  '98s': 0.55,
  '98o': 0.51,
  '87s': 0.54,
  '87o': 0.5,
  '76s': 0.53,
  '76o': 0.49,
  '65s': 0.52,
  '65o': 0.48,
  '54s': 0.51,
  '54o': 0.47,
}

const CHEN_HIGH: Record<Rank, number> = {
  A: 10,
  K: 8,
  Q: 7,
  J: 6,
  T: 5,
  '9': 4.5,
  '8': 4,
  '7': 3.5,
  '6': 3,
  '5': 2.5,
  '4': 2,
  '3': 1.5,
  '2': 1,
}

function chenScore(cards: [Card, Card]): number {
  const [hi, lo] = sortCardsHighFirst(cards)
  let score = CHEN_HIGH[hi.rank]

  if (hi.rank === lo.rank) {
    score = Math.max(5, score * 2)
    return score
  }

  if (hi.suit === lo.suit) score += 2

  const gap = RANK_ORDER[hi.rank] - RANK_ORDER[lo.rank] - 1
  if (gap === 1) score -= 1
  else if (gap === 2) score -= 2
  else if (gap === 3) score -= 4
  else if (gap >= 4) score -= 5

  if (gap <= 1 && RANK_ORDER[hi.rank] < 12) score += 1

  return score
}

/** Map Chen score to rough equity vs 1 random opponent. */
function equityFromChen(score: number): number {
  const clamped = Math.max(0, Math.min(20, score))
  return 0.32 + clamped * 0.025
}

export function equityVsOne(cards: [Card, Card]): number {
  const label = handLabel(cards)
  if (EQUITY_VS_ONE[label] != null) return EQUITY_VS_ONE[label]
  return equityFromChen(chenScore(cards))
}

/**
 * Approximate equity vs N random opponents.
 * Rule of thumb: raise single-opponent equity to power N.
 */
export function estimateEquity(cards: [Card, Card], opponents: number): number {
  const n = Math.max(1, opponents)
  const single = equityVsOne(cards)
  const multi = single ** n
  return Math.min(0.95, Math.max(0.02, multi))
}

export function estimateEquityByLabel(label: string, opponents: number): number {
  const n = Math.max(1, opponents)
  const single = EQUITY_VS_ONE[label] ?? 0.4
  return Math.min(0.95, Math.max(0.02, single ** n))
}

/** Шпаргалка: руки по убыванию вероятности победы vs N оппонентов. */
export function strengthSheet(opponents: number): { label: string; equity: number }[] {
  return Object.keys(EQUITY_VS_ONE)
    .map((label) => ({ label, equity: estimateEquityByLabel(label, opponents) }))
    .sort((a, b) => b.equity - a.equity)
}
