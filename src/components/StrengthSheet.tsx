import { useEffect, useState } from 'react'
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
import { formatPct } from '../poker/potOdds'
import type { Card } from '../poker/types'
import { PlayingCard } from './PlayingCard'
import './StrengthSheet.css'

interface Props {
  playersTotal: number
  open: boolean
  onClose: () => void
}

export function StrengthSheet({ playersTotal, open, onClose }: Props) {
  const [picked, setPicked] = useState<Card[]>([])
  const [players, setPlayers] = useState(playersTotal)

  useEffect(() => {
    if (open) {
      setPlayers(playersTotal)
      setPicked([])
    }
  }, [open, playersTotal])

  if (!open) return null

  const opponents = Math.max(1, players - 1)
  const hole = picked.length === 2 ? ([picked[0], picked[1]] as [Card, Card]) : null
  const winChance = hole ? estimateEquity(hole, opponents) : null

  function toggleCard(card: Card) {
    setPicked((prev) => {
      if (prev.some((c) => sameCard(c, card))) {
        return prev.filter((c) => !sameCard(c, card))
      }
      if (prev.length >= 2) return [prev[1], card]
      return [...prev, card]
    })
  }

  return (
    <div className="sheet-overlay" role="dialog" aria-modal="true" aria-label="Сила руки">
      <div className="sheet">
        <header className="sheet__top">
          <div>
            <p className="sheet__title">Сила руки</p>
            <p className="sheet__sub">Выбери 2 карты и посмотри вероятность победы</p>
          </div>
          <button type="button" className="sheet__close" onClick={onClose}>
            Закрыть
          </button>
        </header>

        <div className="sheet__body">
          <div className="sheet__picked">
            {picked[0] ? (
              <PlayingCard card={picked[0]} size="sm" />
            ) : (
              <div className="sheet__slot">1</div>
            )}
            {picked[1] ? (
              <PlayingCard card={picked[1]} size="sm" />
            ) : (
              <div className="sheet__slot">2</div>
            )}
          </div>

          {hole && <p className="sheet__hand">{handLabel(hole)}</p>}

          <button
            type="button"
            className="sheet__clear"
            onClick={() => setPicked([])}
            disabled={picked.length === 0}
          >
            Сбросить карты
          </button>

          <div className="sheet__deck">
            {ALL_SUITS.map((suit) => (
              <div key={suit} className="sheet__suit-row">
                {ALL_RANKS.map((rank) => {
                  const card: Card = { rank, suit }
                  const selected = picked.some((c) => sameCard(c, card))
                  const red = isRedSuit(suit)
                  return (
                    <button
                      key={cardKey(card)}
                      type="button"
                      className={`sheet__chip ${red ? 'is-red' : 'is-black'} ${selected ? 'is-selected' : ''}`}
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

          <label className="sheet__field">
            <span>Игроков за столом (включая тебя)</span>
            <input
              type="number"
              min={2}
              max={10}
              value={players}
              onChange={(e) => setPlayers(Math.min(10, Math.max(2, Number(e.target.value) || 2)))}
            />
          </label>

          <div className="sheet__result">
            {winChance == null ? (
              <p className="sheet__hint">Выбери две карты, чтобы увидеть % победы.</p>
            ) : (
              <>
                <p>
                  Вероятность победы с {handLabel(hole!)} vs {opponents} опп.:{' '}
                  <strong>{formatPct(winChance)}</strong>
                </p>
                <p className="sheet__hint">
                  Сравни с шансами банка: если % руки больше нужного %, колл выгоднее.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
