import { isRedSuit, rankDisplay, suitSymbol } from '../poker/cards'
import type { Card } from '../poker/types'
import './PlayingCard.css'

interface Props {
  card: Card
  size?: 'md' | 'sm'
}

export function PlayingCard({ card, size = 'md' }: Props) {
  const red = isRedSuit(card.suit)
  return (
    <div
      className={`playing-card playing-card--${size} ${red ? 'is-red' : 'is-black'}`}
      aria-label={`${rankDisplay(card.rank)} ${suitSymbol(card.suit)}`}
    >
      <span className="playing-card__corner playing-card__corner--tl">
        <span className="playing-card__rank">{rankDisplay(card.rank)}</span>
        <span className="playing-card__suit">{suitSymbol(card.suit)}</span>
      </span>
      <span className="playing-card__center">{suitSymbol(card.suit)}</span>
      <span className="playing-card__corner playing-card__corner--br">
        <span className="playing-card__rank">{rankDisplay(card.rank)}</span>
        <span className="playing-card__suit">{suitSymbol(card.suit)}</span>
      </span>
    </div>
  )
}
