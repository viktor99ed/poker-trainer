import { formatPct } from '../poker/potOdds'
import { strengthSheet } from '../poker/equity'
import './StrengthSheet.css'

interface Props {
  playersTotal: number
  open: boolean
  onClose: () => void
}

export function StrengthSheet({ playersTotal, open, onClose }: Props) {
  if (!open) return null

  const opponents = Math.max(1, playersTotal - 1)
  const rows = strengthSheet(opponents)

  return (
    <div className="sheet-overlay" role="dialog" aria-modal="true" aria-label="Сила рук">
      <div className="sheet">
        <header className="sheet__top">
          <div>
            <p className="sheet__title">Сила рук</p>
            <p className="sheet__sub">
              Вероятность победы при {playersTotal} игроках за столом
            </p>
          </div>
          <button type="button" className="sheet__close" onClick={onClose}>
            Закрыть
          </button>
        </header>

        <div className="sheet__hint">
          Сравни с шансами банка: если % руки больше нужного %, колл выгоднее.
        </div>

        <div className="sheet__table-wrap">
          <table className="sheet__table">
            <thead>
              <tr>
                <th>Рука</th>
                <th>Победа</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td>{formatPct(row.equity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
