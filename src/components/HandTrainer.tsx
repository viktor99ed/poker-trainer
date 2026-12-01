import { useEffect, useRef, useState } from 'react'
import { chooseBotAction } from '../handGame/ai'
import {
  START_STACK,
  applyAction,
  availableActions,
  createHand,
  isHeroToAct,
  toCallAmount,
} from '../handGame/engine'
import type { HandState, PlayerAction } from '../handGame/types'
import { formatChips } from '../poker/potOdds'
import { ActionIcon, actionLabel } from './ActionIcon'
import { PlayingCard } from './PlayingCard'
import './HandTrainer.css'

function StatusIcon({ kind }: { kind: 'street' | 'pot' | 'stack' | 'bet' }) {
  const common = {
    viewBox: '0 0 24 24',
    width: 14,
    height: 14,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }
  if (kind === 'street') {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="7" height="10" rx="1.5" />
        <rect x="14" y="5" width="7" height="10" rx="1.5" />
      </svg>
    )
  }
  if (kind === 'pot') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (kind === 'bet') {
    return (
      <svg {...common}>
        <path d="M12 19V8M8 11.5 12 7.5l4 4" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M4 18c1.5-3 3.5-4.5 6-4.5S14.5 15 16 18" />
      <circle cx="10" cy="8" r="3" />
    </svg>
  )
}

interface Props {
  onClose: () => void
}

export function HandTrainer({ onClose }: Props) {
  const [players, setPlayers] = useState(4)
  const [state, setState] = useState<HandState | null>(null)
  const [busy, setBusy] = useState(false)
  const timer = useRef<number | null>(null)

  function clearTimer() {
    if (timer.current != null) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
  }

  function startHand(count = players) {
    clearTimer()
    setBusy(false)
    setState(createHand({ players: count, startStack: START_STACK }))
  }

  /** Новая раздача с теми же стеками (фишки сохраняются). */
  function nextHand() {
    if (!state) {
      startHand()
      return
    }
    clearTimer()
    setBusy(false)
    const heroSeat = state.seats.find((s) => s.isHero)?.id
    setState(
      createHand({
        players: state.seats.length,
        startStack: START_STACK,
        stacks: state.seats.map((s) => s.stack),
        heroSeat,
        dealer: (state.dealer + 1) % state.seats.length,
      }),
    )
  }

  useEffect(() => () => clearTimer(), [])

  useEffect(() => {
    if (!state || state.street === 'over') return
    if (isHeroToAct(state)) {
      setBusy(false)
      return
    }
    setBusy(true)
    clearTimer()
    timer.current = window.setTimeout(() => {
      setState((prev) => {
        if (!prev || prev.street === 'over' || isHeroToAct(prev)) return prev
        const action = chooseBotAction(prev)
        return applyAction(prev, action)
      })
    }, 380)
    return clearTimer
  }, [state])

  function heroAct(action: PlayerAction) {
    if (!state || !isHeroToAct(state)) return
    setState(applyAction(state, action))
  }

  const hero = state?.seats.find((s) => s.isHero)
  const actions = state && isHeroToAct(state) ? availableActions(state) : []
  const callAmt = state && hero ? toCallAmount(state, hero.id) : 0
  const ended = state?.street === 'over'

  return (
    <div className="hand">
      <header className="hand__top">
        <div>
          <p className="hand__brand">Раздачи</p>
        </div>
        <button type="button" className="hand__back" onClick={onClose}>
          К тренажёру
        </button>
      </header>

      {!state ? (
        <section className="hand__setup">
          <p className="hand__setup-title">Новая раздача</p>
          <label className="hand__field">
            <span>Игроков за столом</span>
            <input
              type="number"
              min={2}
              max={8}
              value={players}
              onChange={(e) => setPlayers(Math.min(8, Math.max(2, Number(e.target.value) || 2)))}
            />
          </label>
          <p className="hand__hint">
            Стартовый стек: {formatChips(START_STACK)}. Блайнды 5 / 10. Между раздачами фишки сохраняются.
          </p>
          <button type="button" className="btn btn-next" onClick={() => startHand()}>
            Раздать
          </button>
        </section>
      ) : (
        <section className="hand__table">
          <div className="hand__status">
            <span className="hand__stat" title="Улица">
              <StatusIcon kind="street" />
              {streetLabel(state.street)}
            </span>
            <span className="hand__stat" title="Банк">
              <StatusIcon kind="pot" />
              {formatChips(state.pot)}
            </span>
            <span className="hand__stat" title="Стек">
              <StatusIcon kind="stack" />
              {formatChips(hero?.stack ?? 0)}
            </span>
          </div>

          <div className="hand__board">
            {state.board.length === 0 ? (
              <div className="hand__board-empty" aria-hidden="true">
                <span className="hand__slot" />
                <span className="hand__slot" />
                <span className="hand__slot" />
              </div>
            ) : (
              state.board.map((card, i) => (
                <PlayingCard key={`${card.rank}${card.suit}-${i}`} card={card} size="sm" />
              ))
            )}
          </div>

          <div className="hand__seats">
            {state.seats.map((seat) => {
              const result = state.results.find((r) => r.seatId === seat.id)
              const missed = ended && state.missedNuts.includes(seat.id)
              const won = ended && state.winners.includes(seat.id)
              const showCards = Boolean(seat.hole && (seat.isHero || ended))

              return (
                <div
                  key={seat.id}
                  className={[
                    'hand__seat',
                    seat.isHero ? 'is-hero' : '',
                    seat.folded && !ended ? 'is-folded' : '',
                    seat.folded && ended ? 'is-folded-end' : '',
                    state.toAct === seat.id && !ended ? 'is-turn' : '',
                    won ? 'is-winner' : '',
                    missed ? 'is-missed' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="hand__seat-head">
                    <span className="hand__seat-name">{seat.name}</span>
                    {(seat.lastAction || seat.folded) && (
                      <span
                        className={`hand__badge hand__badge--${seat.lastAction ?? 'fold'}`}
                        title={actionLabel(seat.lastAction ?? 'fold')}
                      >
                        <ActionIcon action={seat.lastAction ?? 'fold'} />
                      </span>
                    )}
                    {won && <span className="hand__badge hand__badge--pot" title="Банк">★</span>}
                  </div>
                  <div className="hand__seat-stack">
                    <StatusIcon kind="stack" />
                    {formatChips(seat.stack)}
                  </div>
                  {!ended && seat.bet > 0 && (
                    <div className="hand__seat-bet">
                      <StatusIcon kind="bet" />
                      {formatChips(seat.bet)}
                    </div>
                  )}
                  {ended && result && <div className="hand__seat-cat">{result.category}</div>}
                  {showCards && seat.hole && (
                    <div className="hand__seat-cards">
                      <PlayingCard card={seat.hole[0]} size="sm" />
                      <PlayingCard card={seat.hole[1]} size="sm" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {ended ? (
            <div className="hand__end">
              <p className="hand__delta">
                <strong>
                  {(state.heroDelta ?? 0) > 0 ? '+' : ''}
                  {formatChips(state.heroDelta ?? 0)}
                </strong>
              </p>
              <button type="button" className="btn btn-next" onClick={nextHand}>
                Следующая раздача
              </button>
              <button type="button" className="hand__reconfigure" onClick={() => setState(null)}>
                Сменить число игроков
              </button>
            </div>
          ) : (
            <div className="hand__actions">
              {busy && !isHeroToAct(state) ? (
                <p className="hand__waiting">…</p>
              ) : (
                <>
                  {actions.includes('fold') && (
                    <button type="button" className="btn btn-no btn-action" onClick={() => heroAct('fold')}>
                      <ActionIcon action="fold" />
                      <span>Фолд</span>
                    </button>
                  )}
                  {actions.includes('check') && (
                    <button type="button" className="btn btn-yes btn-action" onClick={() => heroAct('check')}>
                      <ActionIcon action="check" />
                      <span>Чек</span>
                    </button>
                  )}
                  {actions.includes('call') && (
                    <button type="button" className="btn btn-yes btn-action" onClick={() => heroAct('call')}>
                      <ActionIcon action="call" />
                      <span>Колл {formatChips(callAmt)}</span>
                    </button>
                  )}
                  {actions.includes('raise') && (
                    <button type="button" className="btn btn-next btn-action" onClick={() => heroAct('raise')}>
                      <ActionIcon action="raise" />
                      <span>Рейз</span>
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

function streetLabel(street: HandState['street']): string {
  switch (street) {
    case 'preflop':
      return 'Префлоп'
    case 'flop':
      return 'Флоп'
    case 'turn':
      return 'Терн'
    case 'river':
      return 'Ривер'
    case 'showdown':
      return 'Шоудаун'
    case 'over':
      return 'Конец руки'
    default:
      return street
  }
}
