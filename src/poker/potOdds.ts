/** Required equity to break even on a call. */
export function requiredEquity(pot: number, toCall: number): number {
  if (toCall <= 0) return 0
  return toCall / (pot + toCall)
}

export function shouldCall(equity: number, pot: number, toCall: number): boolean {
  return equity >= requiredEquity(pot, toCall)
}

export function formatPct(value: number): string {
  return `${(value * 100).toFixed(1).replace('.', ',')}%`
}

export function formatChips(value: number): string {
  return value.toLocaleString('ru-RU')
}

/** Example: 115:(155+115)×100 = 42,6% */
export function formatPotOddsFormula(pot: number, toCall: number): string {
  const pct = (requiredEquity(pot, toCall) * 100).toFixed(1).replace('.', ',')
  return `${toCall}:(${pot}+${toCall})×100 = ${pct}%`
}
