import type { Card } from '../poker/types'

export type Street = 'preflop' | 'flop' | 'turn' | 'river' | 'showdown' | 'over'

export type PlayerAction = 'fold' | 'check' | 'call' | 'raise'

export interface Seat {
  id: number
  name: string
  isHero: boolean
  hole: [Card, Card] | null
  stack: number
  bet: number
  folded: boolean
  allIn: boolean
  lastAction: PlayerAction | null
}

export interface HandResult {
  seatId: number
  category: string
  score: number
}

export interface HandState {
  seats: Seat[]
  board: Card[]
  pot: number
  street: Street
  dealer: number
  toAct: number
  currentBet: number
  minRaise: number
  sb: number
  bb: number
  lastAggressor: number | null
  actorsThisStreet: number
  message: string
  winners: number[]
  heroDelta: number | null
  /** Стек героя на старте этой раздачи (для дельты руки) */
  heroStackAtStart: number
  /** Что собралось бы на полном борде у каждого */
  results: HandResult[]
  /** Сфолдили, но на полном борде собрали бы лучшую руку */
  missedNuts: number[]
}

export interface SetupOptions {
  players: number
  /** Общий стек, если stacks не заданы */
  startStack?: number
  /** Стеки по местам с прошлой раздачи */
  stacks?: number[]
  heroSeat?: number
  dealer?: number
  sb?: number
  bb?: number
}
