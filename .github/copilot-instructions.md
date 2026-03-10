# UNO Score Counter – Copilot Instructions

## Project Overview
A Progressive Web App (PWA) for tracking UNO card game scores.
Built with **Vue 3 + Vite + Pinia + vite-plugin-pwa**.

## Tech Stack
- **Framework**: Vue 3 (Composition API)
- **Build tool**: Vite
- **State management**: Pinia
- **PWA**: vite-plugin-pwa
- **Persistence**: localStorage

## Key Features
- Add/remove players
- Enter scores per round
- Auto-calculate totals
- Configurable win threshold (default: 500 pts)
- Installable on mobile (PWA)

## Project Structure
```
src/
  components/
    PlayerSetup.vue     ← add/remove players before game
    ScoreTable.vue      ← scores table per round
    RoundInput.vue      ← enter scores for a round
    WinnerBanner.vue    ← show winner when threshold reached
  stores/
    gameStore.js        ← Pinia store (players, rounds, settings)
  App.vue
  main.js
```

## Rules
- Mobile-first, responsive design
- No backend – localStorage only
- Follow Vue 3 Composition API style
