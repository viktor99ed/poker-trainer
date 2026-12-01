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
  if (roll < 0.22) return 2
  if (roll < 0.44) return 3
  if (roll < 0.64) return 4
  if (roll < 0.8) return 5
  if (roll < 0.93) return 6
  if (roll < 0.98) return 7
  return 8
}

const TO_CALL_SIZES = [25, 30, 40, 50, 60, 75, 80, 100, 120, 150, 180, 200]

type BuiltSpot = {
  pot: number
  toCall: number
  need: number
  shouldCall: boolean
  gap: number
}

/**
 * ~50/50 колл/фолд. Equity близко к pot odds: разрыв строго 5-10%.
 */
export function createScenario(): Scenario {
  const wantCall = Math.random() < 0.5

  for (let attempt = 0; attempt < 400; attempt++) {
    const margin = 0.05 + Math.random() * 0.05
    const cards = dealHoleCards()
    const playersInHand = pickPlayersInHand()
    const opponents = playersInHand - 1
    const equity = estimateEquity(cards, opponents)

    const needTarget = wantCall ? equity - margin : equity + margin
    if (needTarget < 0.22 || needTarget > 0.42) continue
    if (equity < 0.22 || equity > 0.52) continue

    const built = buildPotToCall(equity, needTarget, wantCall)
    if (!built) continue

    return {
      cards,
      handLabel: handLabel(cards),
      pot: built.pot,
      toCall: built.toCall,
      opponents,
      equity,
      requiredEquity: built.need,
      shouldCall: built.shouldCall,
    }
  }

  // Запасной путь: фиксируем wantCall и ищем любую подходящую руку
  return forcedCloseScenario(wantCall)
}

function buildPotToCall(
  equity: number,
  needTarget: number,
  wantCall: boolean,
): BuiltSpot | null {
  const toCall = roundChips(pick(TO_CALL_SIZES))
  const basePot = (toCall * (1 - needTarget)) / needTarget

  for (const delta of [0, -10, 10, -20, 20, -30, 30, -40, 40, -50, 50, -60, 60, -80, 80]) {
    const pot = roundChips(basePot + delta)
    if (pot < 40) continue

    const price = toCall / pot
    if (price < 0.25 || price > 0.85) continue

    const need = requiredEquity(pot, toCall)
    const shouldCall = equity >= need
    const gap = Math.abs(equity - need)

    if (shouldCall !== wantCall) continue
    if (gap < 0.05 || gap > 0.1) continue

    return { pot, toCall, need, shouldCall, gap }
  }

  return null
}

function forcedCloseScenario(wantCall: boolean): Scenario {
  for (let i = 0; i < 500; i++) {
    const margin = 0.07
    const cards = dealHoleCards()
    const opponents = pick([1, 2, 3])
    const equity = estimateEquity(cards, opponents)
    const needTarget = wantCall ? equity - margin : equity + margin
    if (needTarget < 0.22 || needTarget > 0.42) continue
    if (equity < 0.24 || equity > 0.5) continue

    const built = buildPotToCall(equity, needTarget, wantCall)
    if (!built) continue

    return {
      cards,
      handLabel: handLabel(cards),
      pot: built.pot,
      toCall: built.toCall,
      opponents,
      equity,
      requiredEquity: built.need,
      shouldCall: built.shouldCall,
    }
  }

  // Совсем крайний случай: синтетический близкий спот на 2 оппонентах
  const cards = dealHoleCards()
  const opponents = 2
  const toCall = 100
  const pot = wantCall ? 230 : 160
  const equity = estimateEquity(cards, opponents)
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
