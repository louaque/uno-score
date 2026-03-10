<template>
  <div class="winner-overlay">
    <div class="winner-card card">
      <div class="confetti">🎉</div>
      <h2 class="winner-title">{{ game.winner?.name }}</h2>
      <p class="winner-subtitle">remporte la partie !</p>
      <div class="winner-score">{{ game.winner?.total }} pts</div>

      <div class="podium">
        <div v-for="(p, i) in sortedPlayers" :key="p.id" class="podium-row">
          <span class="rank">{{ medals[i] ?? (i + 1) + '.' }}</span>
          <span class="podium-name" :class="{ me: p.id === game.winner?.id }">{{ p.name }}</span>
          <span class="podium-pts">{{ p.total }} pts</span>
        </div>
      </div>

      <button class="btn-primary" @click="game.resetGame()">
        🔄 Nouvelle partie
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const game   = useGameStore()
const medals = ['🥇', '🥈', '🥉']

const sortedPlayers = computed(() =>
  [...game.players].sort((a, b) =>
    game.settings.highScoreWins ? b.total - a.total : a.total - b.total
  )
)
</script>

<style scoped>
.winner-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
  backdrop-filter: blur(4px);
}

.winner-card {
  width: 100%;
  max-width: 380px;
  text-align: center;
  animation: pop .35s cubic-bezier(.18,1.6,.4,1) both;
}

.confetti { font-size: 3rem; margin-bottom: 8px; }

.winner-title {
  font-size: 2rem;
  font-weight: 900;
  color: var(--yellow);
  line-height: 1.1;
}

.winner-subtitle {
  color: var(--text-dim);
  margin: 4px 0 12px;
}

.winner-score {
  font-size: 2.5rem;
  font-weight: 900;
  color: var(--red);
  margin-bottom: 24px;
}

.podium {
  background: rgba(255,255,255,.04);
  border-radius: 10px;
  padding: 12px;
  margin-bottom: 20px;
  text-align: left;
}

.podium-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 4px;
  border-bottom: 1px solid var(--border);
}
.podium-row:last-child { border-bottom: none; }

.rank { font-size: 1.1rem; width: 28px; text-align: center; }
.podium-name { flex: 1; font-weight: 600; }
.podium-name.me { color: var(--yellow); }
.podium-pts { color: var(--text-dim); font-size: .9rem; }

@keyframes pop {
  from { opacity: 0; transform: scale(.7); }
  to   { opacity: 1; transform: scale(1); }
}
</style>
