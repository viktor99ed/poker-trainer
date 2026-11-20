import { dealHoleCards, handLabel } from './cards'
import { estimateEquity } from './equity'
import { requiredEquity } from './potOdds'
import type { Scenario } from './types'

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick<T>(items: T[]): T {
  return items[randomInt(0, items.length - 1)]
}

function roundChips(value: number, step = 5): number {
  return Math.max(step, Math.round(value / step) * step)
}

/** Игроков: чаще 2-6, 7-8 редко. */
function pickPlayersInHand(): number {
  const roll = Math.random()
  if (roll < 0.2) return 2
  if (roll < 0.4) return 3
  if (roll < 0.6) return 4
  if (roll < 0.78) return 5
  if (roll < 0.93) return 6
  if (roll < 0.98) return 7
  return 8
}

/**
 * ~50/50 колл/фолд, решение близкое (не «банк 2000, поставить 5 с AA»).
 */
export function createScenario(): Scenario {
  for (let attempt = 0; attempt < 60; attempt++) {
    const cards = dealHoleCards()
    const playersInHand = pickPlayersInHand()
    const opponents = playersInHand - 1
    const equity = estimateEquity(cards, opponents)

    // Средние руки: слишком сильные/слабые дают очевидные ответы
    if (equity < 0.14 || equity > 0.68) continue

    const wantCall = Math.random() < 0.5
    // Зазор 4-13%: надо чуть посчитать, но не монетка
    const margin = 0.04 + Math.random() * 0.09
    let targetRequired = wantCall ? equity - margin : equity + margin
    targetRequired = Math.min(0.46, Math.max(0.18, targetRequired))

    // После клампа сторона решения могла съехать
    if (wantCall && equity < targetRequired) continue
    if (!wantCall && equity >= targetRequired) continue

    const toCall = roundChips(pick([25, 30, 40, 50, 60, 75, 80, 100, 120, 150, 180, 200, 250]))
    // r = toCall / (pot + toCall)  =>  pot = toCall * (1-r) / r
    let pot = roundChips((toCall * (1 - targetRequired)) / targetRequired)

    if (pot < 40 || toCall < 20) continue

    const price = toCall / pot
    // Не копеечный колл и не олл-ин в крошечный банк
    if (price < 0.22 || price > 0.9) continue

    const need = requiredEquity(pot, toCall)
    const call = equity >= need
    const gap = Math.abs(equity - need)

    if (call !== wantCall) continue
    if (gap < 0.035 || gap > 0.14) continue

    return {
      cards,
      handLabel: handLabel(cards),
      pot,
      toCall,
      opponents,
      equity,
      requiredEquity: need,
      shouldCall: call,
    }
  }

  // Запасной близкий спот
  const cards = dealHoleCards()
  const opponents = 2
  const equity = estimateEquity(cards, opponents)
  const toCall = 100
  const pot = equity >= 0.33 ? 220 : 140
  const need = requiredEquity(pot, toCall)
  return {
    cards,
    handLabel: handLabel(cards),
    pot,
    toCall,
    opponents,
    equity,
    requiredEquity: need,
    shouldCall: equity >= need,
  }
}
