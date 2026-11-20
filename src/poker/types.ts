export type Suit = 'h' | 'd' | 'c' | 's'
export type Rank = 'A' | 'K' | 'Q' | 'J' | 'T' | '9' | '8' | '7' | '6' | '5' | '4' | '3' | '2'

export interface Card {
  rank: Rank
  suit: Suit
}

export interface Scenario {
  cards: [Card, Card]
  handLabel: string
  pot: number
  toCall: number
  opponents: number
  equity: number
  requiredEquity: number
  shouldCall: boolean
}

export type Decision = 'call' | 'fold'
