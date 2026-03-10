<template>
  <div class="score-wrapper card mb">

    <div class="table-header">
      <h2 class="section-title">📊 Scores – manche {{ game.rounds.length }}</h2>
      <span class="threshold-badge">Seuil : {{ game.settings.winThreshold }} pts</span>
    </div>

    <div class="table-scroll">
      <table class="score-table">
        <thead>
          <tr>
            <th class="col-round">#</th>
            <th
              v-for="p in game.players"
              :key="p.id"
              :class="{ 'is-leader': p.id === game.leaderId }"
            >
              {{ p.name }}
              <span v-if="p.id === game.leaderId" class="crown" title="En tête (meilleur score)">👑</span>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(round, i) in game.rounds" :key="round.id">
            <td class="col-round">{{ i + 1 }}</td>
            <td v-for="p in game.players" :key="p.id">
              {{ round.scores[p.id] ?? 0 }}
            </td>
          </tr>
          <tr v-if="!game.rounds.length">
            <td :colspan="game.players.length + 1" class="no-rounds">
              Première manche en cours…
            </td>
          </tr>
        </tbody>

        <tfoot>
          <tr class="totals-row">
            <td class="col-round">∑</td>
            <td
              v-for="p in game.players"
              :key="p.id"
              :class="{
                'is-leader': p.id === game.leaderId,
                'near-win':  nearWin(p)
              }"
            >
              {{ p.total }}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

  </div>
</template>

<script setup>
import { useGameStore } from '../stores/gameStore'

const game = useGameStore()

function nearWin (player) {
  const pct = player.total / game.settings.winThreshold
  return pct >= 0.8 && pct < 1
}
</script>

<style scoped>
.mb { margin-bottom: 16px; }

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  flex-wrap: wrap;
  gap: 8px;
}
.section-title {
  color: var(--yellow);
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: .5px;
}
.threshold-badge {
  font-size: .8rem;
  background: var(--border);
  padding: 4px 10px;
  border-radius: 20px;
  color: var(--text-dim);
}

.table-scroll { overflow-x: auto; }

.score-table {
  width: 100%;
  border-collapse: collapse;
  font-size: .95rem;
}

.score-table th,
.score-table td {
  padding: 9px 12px;
  text-align: center;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}
.score-table th {
  font-size: .85rem;
  text-transform: uppercase;
  letter-spacing: .4px;
  color: var(--text-dim);
  background: rgba(255,255,255,.03);
  position: relative;
}
.col-round { color: var(--text-dim); font-size: .85rem; width: 36px; }

.is-leader { color: var(--yellow); font-weight: 700; }
.near-win   { color: var(--red); font-weight: 600; }

.crown { margin-left: 4px; font-size: .85rem; }

.totals-row td {
  font-size: 1.05rem;
  font-weight: 700;
  background: rgba(255,255,255,.04);
  border-top: 2px solid var(--border);
}

.no-rounds {
  color: var(--text-dim);
  font-style: italic;
  padding: 20px !important;
}
</style>
