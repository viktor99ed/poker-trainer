import { useState } from 'react'
import {
  ALL_RANKS,
  ALL_SUITS,
  cardKey,
  handLabel,
  isRedSuit,
  rankDisplay,
  sameCard,
  suitSymbol,
} from '../poker/cards'
import { estimateEquity } from '../poker/equity'
import { formatPct, formatPotOddsFormula, requiredEquity } from '../poker/potOdds'
import type { Card } from '../poker/types'
import { PlayingCard } from './PlayingCard'
import './Calculator.css'

interface Props {
  onClose: () => void
}

export function Calculator({ onClose }: Props) {
  const [picked, setPicked] = useState<Card[]>([])
  const [players, setPlayers] = useState(2)
  const [pot, setPot] = useState(100)
  const [toCall, setToCall] = useState(50)

  const opponents = Math.max(1, players - 1)
  const hole = picked.length === 2 ? ([picked[0], picked[1]] as [Card, Card]) : null
  const winChance = hole ? estimateEquity(hole, opponents) : null
  const need = requiredEquity(pot, toCall)

  function toggleCard(card: Card) {
    setPicked((prev) => {
      if (prev.some((c) => sameCard(c, card))) {
        return prev.filter((c) => !sameCard(c, card))
      }
      if (prev.length >= 2) return [prev[1], card]
      return [...prev, card]
    })
  }

  function clearCards() {
    setPicked([])
  }

  return (
    <div className="calc">
      <header className="calc__top">
        <div>
          <p className="calc__brand">Калькулятор</p>
          <p className="calc__sub">Шансы банка и вероятность победы</p>
        </div>
        <button type="button" className="calc__back" onClick={onClose}>
          К тренажёру
        </button>
      </header>

      <section className="calc__panel">
        <p className="calc__label">Твоя рука (выбери 2 карты)</p>
        <div className="calc__picked">
          {picked[0] ? <PlayingCard card={picked[0]} /> : <div className="calc__slot">1</div>}
          {picked[1] ? <PlayingCard card={picked[1]} /> : <div className="calc__slot">2</div>}
        </div>
        {hole && <p className="calc__hand">{handLabel(hole)}</p>}
        <button type="button" className="calc__clear" onClick={clearCards} disabled={picked.length === 0}>
          Сбросить карты
        </button>

        <div className="calc__deck">
          {ALL_SUITS.map((suit) => (
            <div key={suit} className="calc__suit-row">
              {ALL_RANKS.map((rank) => {
                const card: Card = { rank, suit }
                const selected = picked.some((c) => sameCard(c, card))
                const red = isRedSuit(suit)
                return (
                  <button
                    key={cardKey(card)}
                    type="button"
                    className={`calc__chip ${red ? 'is-red' : 'is-black'} ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggleCard(card)}
                    aria-pressed={selected}
                  >
                    {rankDisplay(rank)}
                    {suitSymbol(suit)}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        <label className="calc__field">
          <span>Игроков за столом (включая тебя)</span>
          <input
            type="number"
            min={2}
            max={10}
            value={players}
            onChange={(e) => setPlayers(Math.min(10, Math.max(2, Number(e.target.value) || 2)))}
          />
        </label>

        <div className="calc__row">
          <label className="calc__field">
            <span>Банк</span>
            <input
              type="number"
              min={0}
              step={5}
              value={pot}
              onChange={(e) => setPot(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label className="calc__field">
            <span>Нужно поставить</span>
            <input
              type="number"
              min={0}
              step={5}
              value={toCall}
              onChange={(e) => setToCall(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
        </div>

        <div className="calc__result">
          <p>
            Шансы банка (нужная вероятность): <strong>{formatPct(need)}</strong>
          </p>
          <p className="calc__formula">{formatPotOddsFormula(pot, toCall)}</p>
          {winChance != null ? (
            <p>
              Вероятность победы с рукой {handLabel(hole!)} vs {opponents} опп.:{' '}
              <strong>{formatPct(winChance)}</strong>
            </p>
          ) : (
            <p className="calc__hint">Выбери две карты, чтобы увидеть вероятность победы.</p>
          )}
        </div>
      </section>
    </div>
  )
}
