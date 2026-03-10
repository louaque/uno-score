import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'uno_game_state_v2'

export const useGameStore = defineStore('game', () => {
  // ── State ──────────────────────────────────────────────────────────────
  const players   = ref([])                          // [{ id, name, total }]
  const rounds    = ref([])                          // [{ id, scores: { playerId: pts } }]
  const settings  = ref({ winThreshold: 500, highScoreWins: false })
  const gamePhase = ref('setup')                     // 'setup' | 'playing' | 'finished'
  const winner    = ref(null)
  let   nextId    = 1

  // ── Computed ───────────────────────────────────────────────────────────
  const leaderId = computed(() => {
    if (!players.value.length) return null
    // low-score mode: lowest total = leader ; high-score mode: highest total = leader
    return [...players.value].sort((a, b) =>
      settings.value.highScoreWins ? b.total - a.total : a.total - b.total
    )[0].id
  })

  // ── Actions ────────────────────────────────────────────────────────────
  function addPlayer(name) {
    players.value.push({ id: nextId++, name: name.trim(), total: 0 })
    _persist()
  }

  function removePlayer(id) {
    players.value = players.value.filter(p => p.id !== id)
    _persist()
  }

  function startGame() {
    if (players.value.length < 2) return
    gamePhase.value = 'playing'
    _persist()
  }

  function addRound(scores) {
    // scores = { [playerId]: points }
    rounds.value.push({ id: Date.now(), scores: { ...scores } })
    players.value.forEach(p => { p.total += scores[p.id] ?? 0 })

    // Check for winner – game ends when ANY player hits the threshold
    const threshold = settings.value.winThreshold
    const triggered = players.value.find(p => p.total >= threshold)
    if (triggered) {
      const sorted = [...players.value].sort((a, b) =>
        settings.value.highScoreWins ? b.total - a.total : a.total - b.total
      )
      winner.value = { ...sorted[0] }
      gamePhase.value = 'finished'
    }
    _persist()
  }

  function endGame() {
    // Manually end game (for low-score variant)
    const sorted = [...players.value].sort((a, b) =>
      settings.value.highScoreWins ? b.total - a.total : a.total - b.total
    )
    winner.value = { ...sorted[0] }
    gamePhase.value = 'finished'
    _persist()
  }

  function resetGame() {
    players.value  = []
    rounds.value   = []
    winner.value   = null
    gamePhase.value = 'setup'
    nextId = 1
    _persist()
  }

  // ── Persistence ────────────────────────────────────────────────────────
  function _persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      players: players.value,
      rounds:  rounds.value,
      settings: settings.value,
      gamePhase: gamePhase.value,
      winner: winner.value,
      nextId
    }))
  }

  function _restore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const d = JSON.parse(raw)
      players.value   = d.players   || []
      rounds.value    = d.rounds    || []
      settings.value  = d.settings  || { winThreshold: 500, highScoreWins: false }
      gamePhase.value = d.gamePhase || 'setup'
      winner.value    = d.winner    || null
      nextId          = d.nextId    || 1
    } catch {
      // corrupted state – ignore
    }
  }

  _restore()

  return {
    players, rounds, settings, gamePhase, winner, leaderId,
    addPlayer, removePlayer, startGame, addRound, endGame, resetGame
  }
})
