import { createDeck, shuffle, sameCard } from '../poker/cards'
import type { Card } from '../poker/types'
import { evaluateSeven } from './evaluator'

/**
 * Fast Monte Carlo equity for hero vs N unknown opponents given board.
 * iterations kept low for snappy AI.
 */
export function estimateEquityLive(
  hero: [Card, Card],
  board: Card[],
  opponents: number,
  iterations = 180,
): number {
  if (opponents <= 0) return 1

  const used = [...hero, ...board]
  const remaining = createDeck().filter((c) => !used.some((u) => sameCard(u, c)))
  const needBoard = 5 - board.length
  const needOpp = opponents * 2

  let wins = 0
  let ties = 0

  for (let i = 0; i < iterations; i++) {
    const mix = shuffle(remaining)
    let idx = 0
    const fullBoard = [...board]
    for (let b = 0; b < needBoard; b++) fullBoard.push(mix[idx++])

    const heroScore = evaluateSeven([...hero, ...fullBoard])
    let bestOpp = 0
    let oppTiedHero = false

    for (let o = 0; o < opponents; o++) {
      const o1 = mix[idx++]
      const o2 = mix[idx++]
      if (idx > mix.length) break
      const score = evaluateSeven([o1, o2, ...fullBoard])
      if (score > bestOpp) bestOpp = score
      if (score === heroScore) oppTiedHero = true
    }

    // unused but keep for clarity with needOpp
    void needOpp

    if (heroScore > bestOpp) wins += 1
    else if (heroScore === bestOpp || oppTiedHero) ties += 1
  }

  return (wins + ties * 0.5) / iterations
}
