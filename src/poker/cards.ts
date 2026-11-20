import type { Card, Rank, Suit } from './types'

export const ALL_RANKS: Rank[] = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2']
export const ALL_SUITS: Suit[] = ['h', 'd', 'c', 's']


export const RANK_ORDER: Record<Rank, number> = {
  A: 14,
  K: 13,
  Q: 12,
  J: 11,
  T: 10,
  '9': 9,
  '8': 8,
  '7': 7,
  '6': 6,
  '5': 5,
  '4': 4,
  '3': 3,
  '2': 2,
}

export function createDeck(): Card[] {
  const deck: Card[] = []
  for (const suit of ALL_SUITS) {
    for (const rank of ALL_RANKS) {
      deck.push({ rank, suit })
    }
  }
  return deck
}

export function cardKey(card: Card): string {
  return `${card.rank}${card.suit}`
}

export function sameCard(a: Card, b: Card): boolean {
  return a.rank === b.rank && a.suit === b.suit
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function dealHoleCards(): [Card, Card] {
  const [a, b] = shuffle(createDeck())
  return [a, b]
}

export function handLabel(cards: [Card, Card]): string {
  const [c1, c2] = sortCardsHighFirst(cards)
  if (c1.rank === c2.rank) return `${c1.rank}${c2.rank}`
  const suited = c1.suit === c2.suit ? 's' : 'o'
  return `${c1.rank}${c2.rank}${suited}`
}

export function sortCardsHighFirst(cards: [Card, Card]): [Card, Card] {
  const [a, b] = cards
  if (RANK_ORDER[a.rank] >= RANK_ORDER[b.rank]) return [a, b]
  return [b, a]
}

export function suitSymbol(suit: Suit): string {
  switch (suit) {
    case 'h':
      return '♥'
    case 'd':
      return '♦'
    case 'c':
      return '♣'
    case 's':
      return '♠'
  }
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'h' || suit === 'd'
}

export function rankDisplay(rank: Rank): string {
  return rank === 'T' ? '10' : rank
}
