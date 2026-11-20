import { estimateEquityLive } from './equitySim'
import { availableActions, toCallAmount } from './engine'
import type { HandState, PlayerAction } from './types'

const EFFICIENCY = 0.65
/** Иногда продолжают без equity: колл/рейз как блеф, чтобы нельзя было вечно пугать рейзом. */
const BLUFF_RATE = 0.1

function optimalAction(state: HandState): PlayerAction {
  const seat = state.seats[state.toAct]
  const actions = availableActions(state)
  if (actions.length === 0) return 'check'

  const opponents = state.seats.filter((s) => !s.folded && s.id !== seat.id).length
  const equity = estimateEquityLive(seat.hole!, state.board, Math.max(1, opponents), 140)
  const toCall = toCallAmount(state)
  const required = toCall <= 0 ? 0 : toCall / (state.pot + toCall)

  if (toCall <= 0) {
    if (equity >= 0.55 && actions.includes('raise')) return 'raise'
    if (equity >= 0.28) return actions.includes('check') ? 'check' : 'call'
    return actions.includes('check') ? 'check' : 'fold'
  }

  const callOk = equity >= required
  const raiseOk = equity >= required + 0.12 && equity >= 0.5

  if (raiseOk && actions.includes('raise')) return 'raise'
  if (callOk && actions.includes('call')) return 'call'
  if (actions.includes('fold')) return 'fold'
  return actions[0]
}

function pickBluff(state: HandState, correct: PlayerAction): PlayerAction | null {
  const actions = availableActions(state)
  const toCall = toCallAmount(state)

  // Блеф-рейз в чек
  if (toCall <= 0 && correct !== 'raise' && actions.includes('raise')) {
    return 'raise'
  }

  // Блеф-продолжение против ставки/рейза: чаще колл, иногда ререйз
  if (toCall > 0 && (correct === 'fold' || correct === 'check')) {
    if (actions.includes('raise') && Math.random() < 0.35) return 'raise'
    if (actions.includes('call')) return 'call'
  }

  return null
}

function randomWrong(state: HandState, correct: PlayerAction): PlayerAction {
  const actions = availableActions(state).filter((a) => a !== correct)
  if (actions.length === 0) return correct
  return actions[Math.floor(Math.random() * actions.length)]
}

/**
 * 65% по pot odds/equity,
 * отдельно ~10% блеф (колл/рейз без нужной equity),
 * остальное: обычные ошибки.
 */
export function chooseBotAction(state: HandState): PlayerAction {
  const correct = optimalAction(state)

  if (Math.random() < BLUFF_RATE) {
    const bluff = pickBluff(state, correct)
    if (bluff) return bluff
  }

  if (Math.random() < EFFICIENCY) return correct
  return randomWrong(state, correct)
}
