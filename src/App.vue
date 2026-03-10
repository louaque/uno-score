<template>
  <div class="app">

    <!-- Header -->
    <header class="app-header">
      <div class="logo">
        <span class="logo-icon">🎴</span>
        <span>UNO Score</span>
      </div>
      <button
        v-if="game.gamePhase !== 'setup'"
        class="btn-outline"
        @click="confirmReset"
      >
        ↺ Reset
      </button>
    </header>

    <!-- Pages -->
    <PlayerSetup  v-if="game.gamePhase === 'setup'" />

    <template v-else>
      <ScoreTable />
      <RulesPanel   v-if="game.gamePhase === 'playing'" />
      <RoundInput  v-if="game.gamePhase === 'playing'" />
      <WinnerBanner v-if="game.gamePhase === 'finished'" />
    </template>

  </div>
</template>

<script setup>
import { useGameStore  } from './stores/gameStore'
import { useRulesStore } from './stores/rulesStore'
import PlayerSetup  from './components/PlayerSetup.vue'
import ScoreTable   from './components/ScoreTable.vue'
import RoundInput   from './components/RoundInput.vue'
import WinnerBanner from './components/WinnerBanner.vue'
import RulesPanel   from './components/RulesPanel.vue'

const game  = useGameStore()
const rules = useRulesStore()

function confirmReset () {
  if (confirm('Abandonner la partie en cours ?')) {
    rules.clearActive()
    game.resetGame()
  }
}
</script>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 0 14px;
  border-bottom: 2px solid var(--border);
  margin-bottom: 24px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--red);
  letter-spacing: -.5px;
}

.logo-icon { font-size: 1.6rem; }
</style>
