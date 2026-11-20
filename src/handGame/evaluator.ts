import { RANK_ORDER } from '../poker/cards'
import type { Card, Rank } from '../poker/types'

/** Bigger score wins. Format: category * 1e10 + tiebreakers. */
export function evaluateSeven(cards: Card[]): number {
  if (cards.length < 5) return 0
  let best = 0
  const n = cards.length
  for (let a = 0; a < n - 4; a++) {
    for (let b = a + 1; b < n - 3; b++) {
      for (let c = b + 1; c < n - 2; c++) {
        for (let d = c + 1; d < n - 1; d++) {
          for (let e = d + 1; e < n; e++) {
            const score = evaluateFive([cards[a], cards[b], cards[c], cards[d], cards[e]])
            if (score > best) best = score
          }
        }
      }
    }
  }
  return best
}

export function evaluateFive(cards: Card[]): number {
  const ranks = cards.map((c) => RANK_ORDER[c.rank]).sort((a, b) => b - a)
  const suits = cards.map((c) => c.suit)
  const flush = suits.every((s) => s === suits[0])

  const counts = new Map<number, number>()
  for (const r of ranks) counts.set(r, (counts.get(r) ?? 0) + 1)
  const byCount = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])

  const unique = [...new Set(ranks)].sort((a, b) => b - a)
  let straightHigh = 0
  if (unique.length >= 5) {
    for (let i = 0; i <= unique.length - 5; i++) {
      if (unique[i] - unique[i + 4] === 4) {
        straightHigh = unique[i]
        break
      }
    }
  }
  // wheel A-5
  if (!straightHigh && unique.includes(14) && unique.includes(5) && unique.includes(4) && unique.includes(3) && unique.includes(2)) {
    straightHigh = 5
  }

  if (flush && straightHigh) return cat(8, [straightHigh])
  if (byCount[0][1] === 4) return cat(7, [byCount[0][0], byCount[1][0]])
  if (byCount[0][1] === 3 && byCount[1][1] === 2) return cat(6, [byCount[0][0], byCount[1][0]])
  if (flush) return cat(5, ranks)
  if (straightHigh) return cat(4, [straightHigh])
  if (byCount[0][1] === 3) return cat(3, [byCount[0][0], ...byCount.slice(1).map((x) => x[0])])
  if (byCount[0][1] === 2 && byCount[1][1] === 2) {
    const pairs = [byCount[0][0], byCount[1][0]].sort((a, b) => b - a)
    const kicker = byCount[2][0]
    return cat(2, [...pairs, kicker])
  }
  if (byCount[0][1] === 2) return cat(1, [byCount[0][0], ...byCount.slice(1).map((x) => x[0])])
  return cat(0, ranks)
}

function cat(category: number, values: number[]): number {
  let score = category * 1e10
  let mul = 1e8
  for (const v of values.slice(0, 5)) {
    score += v * mul
    mul /= 100
  }
  return score
}

export function handCategoryName(score: number): string {
  const c = Math.floor(score / 1e10)
  switch (c) {
    case 8:
      return 'Стрит-флеш'
    case 7:
      return 'Каре'
    case 6:
      return 'Фулл-хаус'
    case 5:
      return 'Флеш'
    case 4:
      return 'Стрит'
    case 3:
      return 'Сет'
    case 2:
      return 'Две пары'
    case 1:
      return 'Пара'
    default:
      return 'Старшая карта'
  }
}

export function rankValue(rank: Rank): number {
  return RANK_ORDER[rank]
}
