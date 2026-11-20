import { useState } from 'react'
import betIcon from './assets/icon-bet.svg'
import playersIcon from './assets/icon-players.svg'
import chipsIcon from './assets/chips.svg'
import { Calculator } from './components/Calculator'
import { HandTrainer } from './components/HandTrainer'
import { PlayingCard } from './components/PlayingCard'
import { StatsBar } from './components/StatsBar'
import { StrengthSheet } from './components/StrengthSheet'
import { formatChips, formatPct, formatPotOddsFormula } from './poker/potOdds'
import { createScenario } from './poker/scenario'
import type { Decision, Scenario } from './poker/types'
import './App.css'

type Phase = 'decide' | 'result'
type Screen = 'trainer' | 'calculator' | 'hands'

export default function App() {
  const [screen, setScreen] = useState<Screen>('trainer')
  const [scenario, setScenario] = useState<Scenario>(() => createScenario())
  const [phase, setPhase] = useState<Phase>('decide')
  const [lastDecision, setLastDecision] = useState<Decision | null>(null)
  const [correct, setCorrect] = useState(0)
  const [total, setTotal] = useState(0)
  const [sheetOpen, setSheetOpen] = useState(false)

  const wasCorrect =
    lastDecision != null &&
    ((lastDecision === 'call' && scenario.shouldCall) ||
      (lastDecision === 'fold' && !scenario.shouldCall))

  function answer(decision: Decision) {
    if (phase !== 'decide') return
    const ok =
      (decision === 'call' && scenario.shouldCall) ||
      (decision === 'fold' && !scenario.shouldCall)
    setLastDecision(decision)
    setCorrect((c) => c + (ok ? 1 : 0))
    setTotal((t) => t + 1)
    setPhase('result')
  }

  function nextRound() {
    setScenario(createScenario())
    setLastDecision(null)
    setPhase('decide')
  }

  const playersTotal = scenario.opponents + 1

  if (screen === 'calculator') {
    return <Calculator onClose={() => setScreen('trainer')} />
  }

  if (screen === 'hands') {
    return <HandTrainer onClose={() => setScreen('trainer')} />
  }

  return (
    <div className="app-shell">
      <aside className="side-rail side-rail--left" aria-label="Шпаргалка">
        <button
          type="button"
          className="side-rail__btn side-rail__btn--sheet"
          onClick={() => setSheetOpen(true)}
        >
          Сила рук
          <span>шпаргалка</span>
        </button>
      </aside>

      <div className="app">
        <header className="top">
          <p className="brand">Poker Trainer</p>
          <StatsBar correct={correct} total={total} />
        </header>

        <main className="table">
          <section className="table__felt">
            <p className="eyebrow">Твоя рука</p>
            <div className="hole-cards">
              <PlayingCard card={scenario.cards[0]} />
              <PlayingCard card={scenario.cards[1]} />
            </div>
            <p className="hand-label">{scenario.handLabel}</p>

            <dl className="meta">
              <div>
                <dt>
                  <span className="meta__icon meta__icon--chips" aria-hidden="true">
                    <img src={chipsIcon} alt="" />
                  </span>
                  Банк
                </dt>
                <dd>{formatChips(scenario.pot)}</dd>
              </div>
              <div>
                <dt>
                  <span className="meta__icon meta__icon--img" aria-hidden="true">
                    <img src={betIcon} alt="" />
                  </span>
                  Нужно поставить
                </dt>
                <dd>{formatChips(scenario.toCall)}</dd>
              </div>
              <div>
                <dt>
                  <span className="meta__icon meta__icon--img" aria-hidden="true">
                    <img src={playersIcon} alt="" />
                  </span>
                  Игроков
                </dt>
                <dd>{playersTotal}</dd>
              </div>
            </dl>

            {phase === 'decide' ? (
              <div className="actions">
                <p className="prompt">Коллировать эту ставку?</p>
                <div className="actions__row">
                  <button type="button" className="btn btn-yes" onClick={() => answer('call')}>
                    Да
                  </button>
                  <button type="button" className="btn btn-no" onClick={() => answer('fold')}>
                    Нет
                  </button>
                </div>
              </div>
            ) : (
              <div className={`result ${wasCorrect ? 'result--win' : 'result--lose'}`}>
                <p className="result__title">{wasCorrect ? 'Верно' : 'Ошибка'}</p>
                <p className="result__decision">
                  Правильный ответ: {scenario.shouldCall ? 'Да (колл)' : 'Нет (фолд)'}
                </p>
                <ul className="result__math">
                  <li>
                    Шансы банка (нужная вероятность):{' '}
                    <strong>{formatPct(scenario.requiredEquity)}</strong>
                  </li>
                  <li className="result__formula">
                    {formatPotOddsFormula(scenario.pot, scenario.toCall)}
                  </li>
                  <li>
                    Вероятность победы с рукой {scenario.handLabel} vs {scenario.opponents} опп.:{' '}
                    <strong>{formatPct(scenario.equity)}</strong>
                  </li>
                </ul>
                <button type="button" className="btn btn-next" onClick={nextRound}>
                  Следующая рука
                </button>
              </div>
            )}
          </section>
        </main>

        <footer className="foot">
          Локальный тренажёр шансов банка. Без публикации в интернет.
        </footer>
      </div>

      <aside className="side-rail side-rail--right" aria-label="Режимы">
        <button
          type="button"
          className="side-rail__btn"
          onClick={() => setScreen('calculator')}
        >
          Калькулятор
          <span>шансов банка</span>
        </button>
        <button
          type="button"
          className="side-rail__btn side-rail__btn--hands"
          onClick={() => setScreen('hands')}
        >
          Раздачи
          <span>тренировка</span>
        </button>
      </aside>

      <StrengthSheet
        playersTotal={playersTotal}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  )
}
