<template>
  <div>

    <!-- Add player -->
    <div class="card mb">
      <h2 class="section-title">👥 Joueurs</h2>
      <div class="add-row">
        <input
          v-model="newName"
          type="text"
          placeholder="Nom du joueur…"
          maxlength="20"
          @keyup.enter="addPlayer"
        />
        <button class="btn-add" :disabled="!newName.trim()" @click="addPlayer">+</button>
      </div>

      <!-- Player list -->
      <transition-group name="fade" tag="ul" class="player-list">
        <li v-for="p in game.players" :key="p.id" class="player-item">
          <span class="player-name">{{ p.name }}</span>
          <button class="btn-icon" @click="game.removePlayer(p.id)" title="Supprimer">✕</button>
        </li>
      </transition-group>

      <p v-if="!game.players.length" class="hint">Ajoute au moins 2 joueurs pour commencer.</p>
    </div>

    <!-- Settings -->
    <div class="card mb">
      <h2 class="section-title">⚙️ Paramètres</h2>

      <div class="setting-row">
        <label>Seuil de victoire</label>
        <div class="input-unit">
          <input type="number" v-model.number="game.settings.winThreshold" min="50" step="50" />
          <span class="unit">pts</span>
        </div>
      </div>

      <div class="setting-row">
        <label>Mode de score</label>
        <div class="toggle-group">
          <button
            :class="['toggle-btn', { active: !game.settings.highScoreWins }]"
            @click="game.settings.highScoreWins = false"
          >⬇ Score min ✓</button>
          <button
            :class="['toggle-btn', { active: game.settings.highScoreWins }]"
            @click="game.settings.highScoreWins = true"
          >⬆ Score max</button>
        </div>
      </div>
    </div>

    <!-- Start -->
    <button
      class="btn-primary"
      :disabled="game.players.length < 2"
      @click="game.startGame()"
    >
      🚀 Démarrer la partie
      <span v-if="game.players.length >= 2">({{ game.players.length }} joueurs)</span>
    </button>

  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useGameStore } from '../stores/gameStore'

const game    = useGameStore()
const newName = ref('')

function addPlayer () {
  if (!newName.value.trim()) return
  game.addPlayer(newName.value)
  newName.value = ''
}
</script>

<style scoped>
.mb { margin-bottom: 16px; }

.section-title {
  margin-bottom: 14px;
  color: var(--yellow);
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: .5px;
}

.add-row {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}
.add-row input { flex: 1; }
.btn-add {
  background: var(--red);
  color: #fff;
  width: 44px;
  height: 44px;
  font-size: 1.4rem;
  padding: 0;
  flex-shrink: 0;
}
.btn-add:hover:not(:disabled) { background: var(--red-dark); }

.player-list { list-style: none; }
.player-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
}
.player-item:last-child { border-bottom: none; }
.player-name { font-weight: 600; }

.hint { color: var(--text-dim); font-size: .9rem; text-align: center; margin-top: 8px; }

/* Settings */
.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  gap: 12px;
  flex-wrap: wrap;
}
.setting-row:last-child { margin-bottom: 0; }
.setting-row label { font-size: .95rem; color: var(--text-dim); }

.input-unit {
  display: flex;
  align-items: center;
  gap: 6px;
}
.input-unit input { width: 90px; text-align: right; }
.unit { color: var(--text-dim); font-size: .9rem; }

.toggle-group { display: flex; gap: 6px; }
.toggle-btn {
  background: var(--border);
  color: var(--text-dim);
  padding: 7px 12px;
  font-size: .85rem;
  border-radius: 8px;
  font-weight: 600;
  border: 2px solid transparent;
}
.toggle-btn.active {
  background: transparent;
  border-color: var(--red);
  color: var(--text);
}

/* Transition */
.fade-enter-active, .fade-leave-active { transition: all .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateX(10px); }
</style>
