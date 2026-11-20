interface Props {
  correct: number
  total: number
}

export function StatsBar({ correct, total }: Props) {
  const pct = total === 0 ? 0 : Math.round((correct / total) * 100)
  return (
    <div className="stats-bar">
      <span>
        Верно: <strong>{correct}</strong> / {total}
      </span>
      <span>{pct}%</span>
    </div>
  )
}
