import { createDeck, shuffle } from '../poker/cards'
import type { Card } from '../poker/types'
import { evaluateSeven, handCategoryName } from './evaluator'
import type { HandState, PlayerAction, Seat, SetupOptions, Street } from './types'

export const START_STACK = 1000

type Internal = HandState & { _deck: Card[]; _needAct: Set<number> }

function alive(seats: Seat[]): Seat[] {
  return seats.filter((s) => !s.folded)
}

function canAct(s: Seat): boolean {
  return !s.folded && !s.allIn && s.stack > 0
}

function nextIndex(from: number, seats: Seat[], pred: (s: Seat) => boolean): number {
  const n = seats.length
  for (let i = 1; i <= n; i++) {
    const idx = (from + i) % n
    if (pred(seats[idx])) return idx
  }
  return from
}

function putChips(seat: Seat, amount: number, pot: number): number {
  const pay = Math.min(Math.max(0, amount), seat.stack)
  seat.stack -= pay
  seat.bet += pay
  if (seat.stack === 0) seat.allIn = true
  return pot + pay
}

function getNeed(state: HandState): Set<number> {
  return (state as Internal)._needAct
}

function setNeed(state: HandState, ids: number[]): void {
  ;(state as Internal)._needAct = new Set(ids)
}

function deckOf(state: HandState): Card[] {
  return (state as Internal)._deck
}

function setDeck(state: HandState, deck: Card[]): void {
  ;(state as Internal)._deck = deck
}

function cloneState(state: HandState): HandState {
  const copy: HandState = {
    ...state,
    board: [...state.board],
    winners: [...state.winners],
    results: state.results.map((r) => ({ ...r })),
    missedNuts: [...state.missedNuts],
    seats: state.seats.map((s) => ({
      ...s,
      hole: s.hole ? ([s.hole[0], s.hole[1]] as [Card, Card]) : null,
    })),
    heroStackAtStart: state.heroStackAtStart,
  }
  setDeck(copy, [...deckOf(state)])
  setNeed(copy, [...getNeed(state)])
  return copy
}

function markNeedAct(state: HandState, exceptId?: number): void {
  const ids = state.seats.filter(canAct).map((s) => s.id).filter((id) => id !== exceptId)
  setNeed(state, ids)
}

function resolveSeatStack(
  id: number,
  players: number,
  defaultStack: number,
  stacks: number[] | undefined,
  bb: number,
): number {
  const raw = stacks && stacks.length === players ? stacks[id] : defaultStack
  // Выбывших с меньше BB возвращаем в игру с полным бай-ином
  if (raw < bb) return defaultStack
  return raw
}

export function createHand(options: SetupOptions): HandState {
  const players = Math.min(8, Math.max(2, options.players))
  const startStack = options.startStack ?? START_STACK
  const sb = options.sb ?? 5
  const bb = options.bb ?? 10
  const deck = shuffle(createDeck())
  let di = 0

  const heroSeat =
    options.heroSeat != null && options.heroSeat >= 0 && options.heroSeat < players
      ? options.heroSeat
      : Math.floor(Math.random() * players)

  const seats: Seat[] = Array.from({ length: players }, (_, id) => {
    const hole: [Card, Card] = [deck[di++], deck[di++]]
    return {
      id,
      name: id === heroSeat ? 'Ты' : `Бот ${id + 1}`,
      isHero: id === heroSeat,
      hole,
      stack: resolveSeatStack(id, players, startStack, options.stacks, bb),
      bet: 0,
      folded: false,
      allIn: false,
      lastAction: null,
    }
  })

  const dealer =
    options.dealer != null && options.dealer >= 0 && options.dealer < players
      ? options.dealer
      : Math.floor(Math.random() * players)
  const sbIdx = nextIndex(dealer, seats, () => true)
  const bbIdx = nextIndex(sbIdx, seats, () => true)

  let pot = 0
  pot = putChips(seats[sbIdx], Math.min(sb, seats[sbIdx].stack), pot)
  pot = putChips(seats[bbIdx], Math.min(bb, seats[bbIdx].stack), pot)

  const heroStackAtStart = seats[heroSeat].stack + seats[heroSeat].bet

  const state = {
    seats,
    board: [] as Card[],
    pot,
    street: 'preflop' as Street,
    dealer,
    toAct: nextIndex(bbIdx, seats, canAct),
    currentBet: Math.max(...seats.map((s) => s.bet)),
    minRaise: bb,
    sb,
    bb,
    lastAggressor: bbIdx,
    actorsThisStreet: 0,
    message: 'Префлоп · блайнды поставлены',
    winners: [] as number[],
    heroDelta: null as number | null,
    heroStackAtStart,
    results: [],
    missedNuts: [],
  } as HandState

  setDeck(state, deck.slice(di))
  markNeedAct(state)
  return state
}

function dealBoard(state: HandState, count: number): void {
  const deck = deckOf(state)
  deck.shift()
  for (let i = 0; i < count; i++) {
    const c = deck.shift()
    if (c) state.board.push(c)
  }
  setDeck(state, deck)
}

function resetStreet(state: HandState): void {
  for (const s of state.seats) s.bet = 0
  state.currentBet = 0
  state.minRaise = state.bb
  state.lastAggressor = null
  state.actorsThisStreet = 0
}

function fillBoardAndResults(state: HandState): void {
  while (state.board.length < 5) dealBoard(state, 1)
  state.results = state.seats
    .filter((s) => s.hole)
    .map((s) => {
      const score = evaluateSeven([...(s.hole as [Card, Card]), ...state.board])
      return { seatId: s.id, category: handCategoryName(score), score }
    })
    .sort((a, b) => b.score - a.score)
}

function awardPot(state: HandState, winnerIds: number[], reason: 'fold-win' | 'showdown'): HandState {
  fillBoardAndResults(state)

  const share = Math.floor(state.pot / winnerIds.length)
  let rest = state.pot - share * winnerIds.length
  for (const id of winnerIds) {
    let gain = share
    if (rest > 0) {
      gain += 1
      rest -= 1
    }
    state.seats[id].stack += gain
  }
  state.pot = 0
  for (const s of state.seats) s.bet = 0
  state.winners = winnerIds
  state.street = 'over'
  const hero = state.seats.find((s) => s.isHero)!
  state.heroDelta = hero.stack - state.heroStackAtStart

  const bestScore = state.results[0]?.score ?? 0
  const nutIds = state.results.filter((r) => r.score === bestScore).map((r) => r.seatId)
  state.missedNuts = nutIds.filter((id) => state.seats[id].folded)

  void reason
  state.message = ''

  setNeed(state, [])
  return state
}

function showdown(state: HandState): HandState {
  while (state.board.length < 5) dealBoard(state, 1)
  const contenders = alive(state.seats)
  const scored = contenders.map((s) => ({
    id: s.id,
    score: evaluateSeven([...(s.hole as [Card, Card]), ...state.board]),
  }))
  const best = Math.max(...scored.map((s) => s.score))
  const winners = scored.filter((s) => s.score === best).map((s) => s.id)
  return awardPot(state, winners, 'showdown')
}

function advanceStreet(state: HandState): HandState {
  const left = alive(state.seats)
  if (left.length === 1) return awardPot(state, [left[0].id], 'fold-win')

  if (state.street === 'river') return showdown(state)

  resetStreet(state)
  for (const s of state.seats) {
    if (!s.folded) s.lastAction = null
  }

  if (state.street === 'preflop') {
    state.street = 'flop'
    dealBoard(state, 3)
    state.message = ''
  } else if (state.street === 'flop') {
    state.street = 'turn'
    dealBoard(state, 1)
    state.message = ''
  } else if (state.street === 'turn') {
    state.street = 'river'
    dealBoard(state, 1)
    state.message = ''
  }

  const actors = state.seats.filter(canAct)
  if (actors.length === 0) return advanceStreet(state)

  markNeedAct(state)
  state.toAct = nextIndex(state.dealer, state.seats, (s) => getNeed(state).has(s.id))
  return state
}

export function availableActions(state: HandState): PlayerAction[] {
  if (state.street === 'over') return []
  const seat = state.seats[state.toAct]
  if (!seat || !canAct(seat)) return []
  const toCall = state.currentBet - seat.bet
  const actions: PlayerAction[] = ['fold']
  if (toCall <= 0) actions.push('check')
  else actions.push('call')
  if (seat.stack > toCall) actions.push('raise')
  return actions
}

export function raiseSize(state: HandState, seat: Seat): number {
  const raiseBy = Math.max(state.minRaise, Math.floor(Math.max(state.pot, state.bb * 2) * 0.66))
  const target = state.currentBet + raiseBy
  return Math.min(seat.bet + seat.stack, Math.max(target, state.currentBet + state.minRaise))
}

export function toCallAmount(state: HandState, seatId = state.toAct): number {
  const seat = state.seats[seatId]
  return Math.max(0, Math.min(state.currentBet - seat.bet, seat.stack))
}

export function applyAction(state: HandState, action: PlayerAction): HandState {
  const next = cloneState(state)
  if (next.street === 'over') return next

  const seat = next.seats[next.toAct]
  if (!canAct(seat)) {
    getNeed(next).delete(seat.id)
    next.toAct = pickNext(next)
    return finishOrContinue(next)
  }

  const toCall = next.currentBet - seat.bet

  seat.lastAction = action

  if (action === 'fold') {
    seat.folded = true
    next.message = ''
    getNeed(next).delete(seat.id)
    if (alive(next.seats).length === 1) return awardPot(next, [alive(next.seats)[0].id], 'fold-win')
  } else if (action === 'check') {
    next.message = ''
    getNeed(next).delete(seat.id)
  } else if (action === 'call') {
    next.pot = putChips(seat, toCall, next.pot)
    next.message = ''
    getNeed(next).delete(seat.id)
  } else if (action === 'raise') {
    const target = raiseSize(next, seat)
    const need = target - seat.bet
    const prevBet = next.currentBet
    next.pot = putChips(seat, need, next.pot)
    if (seat.bet > prevBet) {
      next.minRaise = Math.max(next.bb, seat.bet - prevBet)
      next.currentBet = seat.bet
      next.lastAggressor = seat.id
      markNeedAct(next, seat.id)
    } else {
      getNeed(next).delete(seat.id)
    }
    next.message = ''
  }

  next.actorsThisStreet += 1
  next.toAct = pickNext(next)
  return finishOrContinue(next)
}

function pickNext(state: HandState): number {
  const need = getNeed(state)
  if (need.size === 0) return state.toAct
  return nextIndex(state.toAct, state.seats, (s) => need.has(s.id) && canAct(s))
}

function finishOrContinue(state: HandState): HandState {
  if (alive(state.seats).length === 1) return awardPot(state, [alive(state.seats)[0].id], 'fold-win')

  // clean need set of people who can't act
  for (const id of [...getNeed(state)]) {
    if (!canAct(state.seats[id])) getNeed(state).delete(id)
  }

  if (getNeed(state).size === 0) return advanceStreet(state)

  if (!getNeed(state).has(state.toAct) || !canAct(state.seats[state.toAct])) {
    state.toAct = pickNext(state)
  }
  return state
}

export function isHeroToAct(state: HandState): boolean {
  return (
    state.street !== 'over' &&
    state.seats[state.toAct]?.isHero === true &&
    canAct(state.seats[state.toAct]) &&
    getNeed(state).has(state.toAct)
  )
}
