<template>
  <div class="card round-input">

    <h2 class="section-title">✏️ Manche {{ game.rounds.length + 1 }}</h2>

    <!-- ① Sélection du gagnant de la manche -->
    <div class="winner-section">
      <p class="winner-label">👑 Qui a <strong>gagné</strong> cette manche ?</p>
      <div class="winner-btns">
        <button
          v-for="p in game.players"
          :key="p.id"
          :class="['winner-btn', { active: roundWinnerId === p.id }]"
          @click="selectWinner(p.id)"
        >
          <span class="winner-btn-name">{{ p.name }}</span>
          <span v-if="roundWinnerId === p.id" class="winner-check">✓</span>
        </button>
      </div>
      <transition name="slide">
        <div v-if="roundWinnerId" class="winner-badge">
          🎉 <strong>{{ winnerName }}</strong> gagne cette manche → <span class="bonus">−20 pts</span>
        </div>
      </transition>
    </div>

    <!-- ② Scores des autres joueurs -->
    <transition name="slide">
      <div v-if="roundWinnerId" class="scores-section">
        <p class="scores-label">🃏 Cartes restantes des autres</p>
        <div class="scores-form">
          <div v-for="p in otherPlayers" :key="p.id" class="score-row">
            <label>
              <span class="player-name">{{ p.name }}</span>
              <span class="player-total">Total : {{ p.total }} pts</span>
            </label>
            <input
              type="number"
              v-model.number="scores[p.id]"
              min="0"
              placeholder="0"
              @focus="$event.target.select()"
            />
          </div>
        </div>
      </div>
    </transition>

    <!-- ③ Valider -->
    <button class="btn-primary" @click="submitRound" :disabled="!canSubmit">
      ✅ Valider la manche
    </button>

    <button class="btn-outline end-btn" @click="game.endGame()">
      🏁 Terminer la partie
    </button>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const game          = useGameStore()
const roundWinnerId = ref(null)
const scores        = ref({})

const otherPlayers = computed(() =>
  game.players.filter(p => p.id !== roundWinnerId.value)
)

const winnerName = computed(() =>
  game.players.find(p => p.id === roundWinnerId.value)?.name
)

const canSubmit = computed(() =>
  roundWinnerId.value !== null &&
  otherPlayers.value.every(p => scores.value[p.id] !== null && scores.value[p.id] !== '')
)

function selectWinner (id) {
  roundWinnerId.value = id
  scores.value = Object.fromEntries(
    game.players.filter(p => p.id !== id).map(p => [p.id, null])
  )
}

function submitRound () {
  if (!canSubmit.value) return
  const allScores = {
    [roundWinnerId.value]: -20,
    ...Object.fromEntries(
      otherPlayers.value.map(p => [p.id, Number(scores.value[p.id]) || 0])
    )
  }
  game.addRound(allScores)
  roundWinnerId.value = null
  scores.value = {}
}
</script>

<style scoped>
.round-input { margin-bottom: 16px; display: flex; flex-direction: column; gap: 16px; }

.section-title {
  color: var(--yellow);
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: .5px;
}

/* Winner selector */
.winner-section { display: flex; flex-direction: column; gap: 10px; }
.winner-label { font-size: .95rem; color: var(--text-dim); }
.winner-label strong { color: var(--text); }

.winner-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.winner-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--border);
  color: var(--text-dim);
  padding: 10px 18px;
  border-radius: 30px;
  font-size: 1rem;
  font-weight: 600;
  border: 2px solid transparent;
  transition: all .15s;
}
.winner-btn:hover { border-color: var(--yellow); color: var(--text); }
.winner-btn.active {
  background: rgba(245, 197, 24, .15);
  border-color: var(--yellow);
  color: var(--yellow);
}
.winner-btn-name { }
.winner-check { font-size: 1.1rem; }

.winner-badge {
  background: rgba(39, 174, 96, .15);
  border: 1px solid var(--green);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: .95rem;
  color: var(--text);
}
.bonus { color: var(--green); font-weight: 700; font-size: 1rem; }

/* Scores section */
.scores-section { display: flex; flex-direction: column; gap: 10px; }
.scores-label { font-size: .95rem; color: var(--text-dim); }

.scores-form { display: flex; flex-direction: column; gap: 12px; }

.score-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.score-row label {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.player-name { font-weight: 600; }
.player-total { font-size: .8rem; color: var(--text-dim); }

.score-row input {
  width: 90px;
  text-align: right;
  flex-shrink: 0;
  font-size: 1.1rem;
  font-weight: 700;
}

.end-btn { width: 100%; text-align: center; }

/* Transition */
.slide-enter-active, .slide-leave-active { transition: all .2s ease; }
.slide-enter-from, .slide-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
