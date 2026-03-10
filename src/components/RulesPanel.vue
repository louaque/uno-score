<template>
  <div class="card rules-panel">

    <!-- Header -->
    <div class="rules-header">
      <h2 class="section-title">
        🎯 Règles du Zéro
        <span class="rules-count">{{ rules.activeRules.length }}/3</span>
      </h2>
      <button class="btn-zero" @click="openModal">🃏 Jouer un 0</button>
    </div>

    <!-- 3 slots toujours visibles -->
    <div class="rules-grid">
      <div
        v-for="(rule, i) in paddedRules"
        :key="rule ? rule.id : `empty-${i}`"
        :class="['rule-slot', rule ? 'filled' : 'empty', rule && i === 0 && rules.activeRules.length === 3 ? 'oldest' : '']"
      >
        <template v-if="rule">
          <div class="rule-slot-top">
            <span class="rule-num">{{ i + 1 }}</span>
            <span v-if="i === 0 && rules.activeRules.length === 3" class="oldest-tag">⏳ expirée prochaine</span>
            <button class="btn-icon rule-del" @click="rules.removeActiveRule(rule.id)">✕</button>
          </div>
          <div class="rule-name">{{ rule.name }}</div>
          <div class="rule-desc">{{ rule.description }}</div>
          <div class="rule-author">par {{ rule.author }}</div>
        </template>
        <template v-else>
          <span class="slot-plus">+</span>
          <span class="slot-label">Slot libre</span>
        </template>
      </div>
    </div>

  </div>

  <!-- Modal -->
  <teleport to="body">
    <transition name="fade-modal">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal-card card">

          <div class="modal-title">🃏 Jouer un Zéro</div>

          <!-- Étape 1 : qui joue ? -->
          <div class="modal-section">
            <p class="modal-label">Qui joue le zéro ?</p>
            <div class="player-btns">
              <button
                v-for="p in game.players"
                :key="p.id"
                :class="['pill-btn', { active: selectedPlayerId === p.id }]"
                @click="selectedPlayerId = p.id"
              >{{ p.name }}</button>
            </div>
          </div>

          <!-- Étape 2 : inventer ou tirer au sort -->
          <transition name="slide">
            <div v-if="selectedPlayerId" class="modal-section">
              <div class="tab-group">
                <button :class="['tab-btn', { active: mode === 'invent' }]" @click="mode = 'invent'">✏️ Inventer</button>
                <button :class="['tab-btn', { active: mode === 'random' }]" @click="switchRandom">🎲 Tirer au sort</button>
              </div>

              <!-- Formulaire libre -->
              <div v-if="mode === 'invent'" class="invent-form">
                <input v-model="newName" type="text" placeholder="Nom de la règle…" maxlength="50" />
                <textarea v-model="newDesc" placeholder="Décris la règle…" rows="3" maxlength="200"></textarea>
              </div>

              <!-- Tirage bible -->
              <div v-else class="random-section">
                <div v-if="picked" class="picked-card">
                  <div class="picked-name">{{ picked.name }}</div>
                  <div class="picked-desc">{{ picked.description }}</div>
                  <div class="picked-origin">inventée par {{ picked.author }}</div>
                </div>
                <div v-else class="bible-empty">
                  <template v-if="!rules.bible.length">
                    📖 La bible est vide.<br>
                    <small>Invente la première règle !</small>
                  </template>
                  <template v-else>
                    ✅ Toutes les règles de la bible sont déjà actives !<br>
                    <small>Invente-en une nouvelle.</small>
                  </template>
                </div>
                <button v-if="rules.randomFromBible() !== null || picked" class="btn-outline reroll-btn" @click="reroll">🔀 Autre règle</button>
              </div>
            </div>
          </transition>

          <!-- Avertissement remplacement -->
          <transition name="slide">
            <div v-if="rules.activeRules.length === 3 && selectedPlayerId" class="replace-warn">
              ⚠️ Supprimera la règle <strong>« {{ rules.activeRules[0].name }} »</strong>
            </div>
          </transition>

          <!-- Actions -->
          <div class="modal-actions">
            <button class="btn-outline" @click="closeModal">Annuler</button>
            <button class="btn-primary modal-confirm" :disabled="!canConfirm" @click="confirm">✅ Appliquer</button>
          </div>

        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useGameStore  } from '../stores/gameStore'
import { useRulesStore } from '../stores/rulesStore'

const game  = useGameStore()
const rules = useRulesStore()

// ── Modal state ─────────────────────────────────────────────────────────
const showModal      = ref(false)
const selectedPlayerId = ref(null)
const mode           = ref('invent')
const newName        = ref('')
const newDesc        = ref('')
const picked         = ref(null)

// Toujours 3 slots (null = vide)
const paddedRules = computed(() => {
  const arr = [...rules.activeRules]
  while (arr.length < 3) arr.push(null)
  return arr
})

const selectedPlayerName = computed(() =>
  game.players.find(p => p.id === selectedPlayerId.value)?.name ?? ''
)

const canConfirm = computed(() => {
  if (!selectedPlayerId.value) return false
  if (mode.value === 'invent') return newName.value.trim() && newDesc.value.trim()
  return picked.value !== null
})

// ── Actions ──────────────────────────────────────────────────────────────
function openModal () {
  selectedPlayerId.value = null
  mode.value  = 'invent'
  newName.value = ''
  newDesc.value = ''
  picked.value  = null
  showModal.value = true
}

function closeModal () { showModal.value = false }

function switchRandom () {
  mode.value = 'random'
  reroll()
}

function reroll () { picked.value = rules.randomFromBible() }

function confirm () {
  if (!canConfirm.value) return
  if (mode.value === 'invent') {
    rules.addRule(newName.value, newDesc.value, selectedPlayerName.value)
  } else {
    rules.activateFromBible(picked.value, selectedPlayerName.value)
  }
  closeModal()
}
</script>

<style scoped>
.rules-panel { margin-bottom: 16px; }

.rules-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.section-title {
  color: var(--yellow);
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: .5px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.rules-count {
  background: var(--border);
  color: var(--text-dim);
  font-size: .72rem;
  padding: 2px 8px;
  border-radius: 20px;
  font-weight: 700;
}
.btn-zero {
  background: var(--red);
  color: #fff;
  padding: 8px 16px;
  font-size: .88rem;
  font-weight: 700;
  border-radius: 20px;
}
.btn-zero:hover { background: var(--red-dark); }

/* Grid 3 slots */
.rules-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.rule-slot {
  border-radius: 10px;
  padding: 10px;
  min-height: 115px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.rule-slot.filled {
  background: rgba(245,197,24,.08);
  border: 1px solid rgba(245,197,24,.3);
}
.rule-slot.filled.oldest {
  background: rgba(227,24,55,.08);
  border-color: rgba(227,24,55,.45);
}
.rule-slot.empty {
  background: rgba(255,255,255,.02);
  border: 2px dashed var(--border);
  align-items: center;
  justify-content: center;
  opacity: .45;
}
.rule-slot-top {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 2px;
}
.rule-num {
  width: 18px; height: 18px;
  background: var(--border);
  border-radius: 50%;
  font-size: .68rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.oldest-tag {
  font-size: .58rem;
  color: var(--red);
  font-weight: 700;
  flex: 1;
}
.rule-del { margin-left: auto; font-size: .7rem; padding: 1px 4px; }
.rule-name { font-weight: 700; font-size: .82rem; line-height: 1.2; }
.rule-desc {
  font-size: .72rem;
  color: var(--text-dim);
  line-height: 1.3;
  flex: 1;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}
.rule-author { font-size: .62rem; color: var(--text-dim); font-style: italic; }
.slot-plus  { font-size: 1.4rem; color: var(--border); }
.slot-label { font-size: .72rem; color: var(--text-dim); }

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.78);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 16px;
  backdrop-filter: blur(4px);
}
.modal-card {
  width: 100%;
  max-width: 420px;
  max-height: 92vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.modal-title { font-size: 1.15rem; font-weight: 800; color: var(--yellow); }
.modal-section { display: flex; flex-direction: column; gap: 10px; }
.modal-label { font-size: .88rem; color: var(--text-dim); }
.player-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.pill-btn {
  background: var(--border);
  color: var(--text-dim);
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: 600;
  border: 2px solid transparent;
  font-size: .9rem;
}
.pill-btn:hover { border-color: var(--yellow); color: var(--text); }
.pill-btn.active { background: rgba(245,197,24,.15); border-color: var(--yellow); color: var(--yellow); }

.tab-group { display: flex; gap: 8px; }
.tab-btn {
  flex: 1;
  background: var(--border);
  color: var(--text-dim);
  padding: 9px;
  border-radius: 8px;
  font-weight: 600;
  font-size: .88rem;
  border: 2px solid transparent;
}
.tab-btn.active { background: transparent; border-color: var(--red); color: var(--text); }

.invent-form { display: flex; flex-direction: column; gap: 10px; }
textarea {
  background: var(--panel);
  border: 2px solid var(--border);
  border-radius: var(--radius);
  color: var(--text);
  font-size: .95rem;
  padding: 10px 14px;
  outline: none;
  resize: vertical;
  font-family: inherit;
  transition: border-color .2s;
}
textarea:focus { border-color: var(--red); }
textarea::placeholder { color: var(--text-dim); }

.random-section { display: flex; flex-direction: column; gap: 10px; }
.picked-card {
  background: rgba(39,174,96,.1);
  border: 1px solid var(--green);
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.picked-name   { font-weight: 700; font-size: 1rem; }
.picked-desc   { font-size: .88rem; color: var(--text-dim); line-height: 1.4; }
.picked-origin { font-size: .72rem; color: var(--text-dim); font-style: italic; }
.bible-empty   { text-align: center; color: var(--text-dim); padding: 16px; line-height: 1.7; }
.reroll-btn    { align-self: flex-start; }

.replace-warn {
  background: rgba(227,24,55,.1);
  border: 1px solid rgba(227,24,55,.4);
  border-radius: 8px;
  padding: 10px 14px;
  font-size: .85rem;
}
.modal-actions { display: flex; gap: 10px; }
.modal-actions .btn-outline { flex: 1; text-align: center; }
.modal-confirm { flex: 2; }

/* Transitions */
.fade-modal-enter-active, .fade-modal-leave-active { transition: all .2s; }
.fade-modal-enter-from,   .fade-modal-leave-to    { opacity: 0; transform: scale(.94); }
.slide-enter-active, .slide-leave-active { transition: all .2s ease; }
.slide-enter-from,   .slide-leave-to    { opacity: 0; transform: translateY(-6px); }
</style>
