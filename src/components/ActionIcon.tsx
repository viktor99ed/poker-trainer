import type { PlayerAction } from '../handGame/types'

interface Props {
  action: PlayerAction
  className?: string
}

/** Compact SVG icons for fold / check / call / raise */
export function ActionIcon({ action, className }: Props) {
  const common = {
    viewBox: '0 0 24 24',
    width: 20,
    height: 20,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  }

  if (action === 'fold') {
    return (
      <svg {...common}>
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    )
  }

  if (action === 'check') {
    return (
      <svg {...common}>
        <path d="M5 12.5l4.5 4.5L19 7" />
      </svg>
    )
  }

  if (action === 'call') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="7.5" />
        <path d="M12 8v8M9.5 10.5c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 2-2.5 2-2.5.8-2.5 2 1.1 2 2.5 2 2.5-.8 2.5-2" />
      </svg>
    )
  }

  // raise
  return (
    <svg {...common}>
      <path d="M12 19V7M7.5 11.5 12 7l4.5 4.5" />
      <path d="M6 19h12" />
    </svg>
  )
}

export function actionLabel(action: PlayerAction): string {
  switch (action) {
    case 'fold':
      return 'Фолд'
    case 'check':
      return 'Чек'
    case 'call':
      return 'Колл'
    case 'raise':
      return 'Рейз'
  }
}
