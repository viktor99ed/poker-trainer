import { useState } from 'react'
import {
  ALL_RANKS,
  ALL_SUITS,
  isRedSuit,
  rankDisplay,
  sameCard,
  suitSymbol,
} from '../poker/cards'
import type { Card, Rank, Suit } from '../poker/types'
import { PlayingCard } from './PlayingCard'
import './CardPicker.css'

const RANKS_2_TO_A: Rank[] = [...ALL_RANKS].reverse()

interface Props {
  picked: Card[]
  onChange: (cards: Card[]) => void
  maxCards?: number
}

export function CardPicker({ picked, onChange, maxCards = 2 }: Props) {
  const [pendingRank, setPendingRank] = useState<Rank | null>(null)

  const nextSlot = Math.min(picked.length + 1, maxCards)
  const complete = picked.length >= maxCards

  function clearAll() {
    setPendingRank(null)
    onChange([])
  }

  function removeAt(index: number) {
    setPendingRank(null)
    onChange(picked.filter((_, i) => i !== index))
  }

  function pickRank(rank: Rank) {
    if (complete) return
    setPendingRank(rank)
  }

  function pickSuit(suit: Suit) {
    if (!pendingRank || complete) return
    const card: Card = { rank: pendingRank, suit }
    if (picked.some((c) => sameCard(c, card))) {
      setPendingRank(null)
      return
    }
    onChange([...picked, card])
    setPendingRank(null)
  }

  const hint = complete
    ? 'Две карты выбраны. Можно сбросить или убрать карту нажатием.'
    : pendingRank
      ? `Карта ${nextSlot}: выбери масть для ${rankDisplay(pendingRank)}`
      : `Карта ${nextSlot}: сначала достоинство (2-A), потом масть`

  return (
    <div className="card-picker">
      <div className="card-picker__picked">
        {Array.from({ length: maxCards }, (_, i) => {
          const card = picked[i]
          if (card) {
            return (
              <button
                key={`picked-${i}`}
                type="button"
                className="card-picker__card-btn"
                onClick={() => removeAt(i)}
                title="Убрать карту"
              >
                <PlayingCard card={card} size="sm" />
              </button>
            )
          }
          return (
            <div
              key={`slot-${i}`}
              className={`card-picker__slot ${!complete && i === picked.length ? 'is-active' : ''}`}
            >
              {i + 1}
            </div>
          )
        })}
      </div>

      <p className="card-picker__hint">{hint}</p>

      <button
        type="button"
        className="card-picker__clear"
        onClick={clearAll}
        disabled={picked.length === 0 && pendingRank == null}
      >
        Сбросить карты
      </button>

      <p className="card-picker__label">Достоинство</p>
      <div className="card-picker__ranks" role="group" aria-label="Достоинство карты">
        {RANKS_2_TO_A.map((rank) => (
          <button
            key={rank}
            type="button"
            className={`card-picker__rank ${pendingRank === rank ? 'is-selected' : ''}`}
            onClick={() => pickRank(rank)}
            disabled={complete}
            aria-pressed={pendingRank === rank}
          >
            {rankDisplay(rank)}
          </button>
        ))}
      </div>

      <p className="card-picker__label">Масть</p>
      <div className="card-picker__suits" role="group" aria-label="Масть карты">
        {ALL_SUITS.map((suit) => {
          const red = isRedSuit(suit)
          const disabled = complete || pendingRank == null
          return (
            <button
              key={suit}
              type="button"
              className={`card-picker__suit ${red ? 'is-red' : 'is-black'}`}
              onClick={() => pickSuit(suit)}
              disabled={disabled}
            >
              {suitSymbol(suit)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
