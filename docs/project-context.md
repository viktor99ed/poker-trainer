# Контекст Poker Trainer

Краткая выжимка для людей. Для агента Cursor канон в `.cursor/rules/project-context.mdc`.

## Что это

Тренажёр решений колл/фолд по pot odds против equity руки + калькулятор + режим быстрых раздач против ботов. PWA, RU UI.

Публичный URL: https://viktor99ed.github.io/poker-trainer/

## Правило решения (тренажёр)

`shouldCall = handEquity >= toCall / (pot + toCall)`

Equity в MVP preflop из локальной таблицы, не из полной симуляции колоды на каждом раунде.

## Режимы

| Экран | Папки | Суть |
| --- | --- | --- |
| Тренажёр | `src/App.tsx`, `src/poker/` | Да/нет по цифрам, счётчик верных |
| Калькулятор | `src/components/Calculator.*` | Ручной pot odds / рука |
| Раздачи | `src/handGame/`, `HandTrainer.*` | Улицы, боты ~65% efficiency + 10% блеф |

## Запуск

```bash
cd "D:\projects\poker trainer"
npm run dev
```

Или `открыть.bat` → http://localhost:5173/

## Источник истории

Канон пути проекта: `D:\projects\poker trainer` (диск C не использовать).

Старый транскрипт Cursor (только чтение истории):  
`C:\Users\vk555\.cursor\projects\c-Users-vk555-Projects-poker-trainer\agent-transcripts\`
