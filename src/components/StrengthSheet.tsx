import { useEffect, useState } from 'react'
import { handLabel } from '../poker/cards'
import { estimateEquity } from '../poker/equity'
import { formatPct } from '../poker/potOdds'
import type { Card } from '../poker/types'
import { CardPicker } from './CardPicker'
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
          <CardPicker picked={picked} onChange={setPicked} />

          {hole && <p className="sheet__hand">{handLabel(hole)}</p>}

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
