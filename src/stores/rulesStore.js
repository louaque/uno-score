import { defineStore } from 'pinia'
import { ref } from 'vue'

const BIBLE_KEY  = 'uno_rules_bible'
const ACTIVE_KEY = 'uno_active_rules'

export const useRulesStore = defineStore('rules', () => {
  const bible       = ref([])   // toutes les règles depuis la création de l'app
  const activeRules = ref([])   // max 3, FIFO (index 0 = la plus ancienne)
  let nextId = 1

  // Crée une nouvelle règle → bible + active
  function addRule (name, description, author) {
    const rule = { id: nextId++, name: name.trim(), description: description.trim(), author, createdAt: Date.now() }
    bible.value.push(rule)
    _pushActive({ ...rule })
    _persist()
    return rule
  }

  // Active une règle existante de la bible (tirer au sort)
  function activateFromBible (sourceRule, author) {
    const rule = { ...sourceRule, id: nextId++, author, createdAt: Date.now(), fromBible: true }
    _pushActive(rule)
    _persist()
    return rule
  }

  function removeActiveRule (id) {
    activeRules.value = activeRules.value.filter(r => r.id !== id)
    _persistActive()
  }

  function clearActive () {
    activeRules.value = []
    _persistActive()
  }

  // Tire une règle aléatoire de la bible — exclut les règles déjà actives
  function randomFromBible () {
    const activeNames = new Set(activeRules.value.map(r => r.name.toLowerCase()))
    const pool = bible.value.filter(r => !activeNames.has(r.name.toLowerCase()))
    if (!pool.length) return null
    return pool[Math.floor(Math.random() * pool.length)]
  }

  // ── Helpers ───────────────────────────────────────────────────────────
  function _pushActive (rule) {
    activeRules.value.push(rule)
    if (activeRules.value.length > 3) activeRules.value.shift()
  }

  function _persist () {
    localStorage.setItem(BIBLE_KEY,  JSON.stringify({ rules: bible.value, nextId }))
    _persistActive()
  }

  function _persistActive () {
    localStorage.setItem(ACTIVE_KEY, JSON.stringify(activeRules.value))
  }

  function _restore () {
    try {
      const rawBible = localStorage.getItem(BIBLE_KEY)
      if (rawBible) {
        const d = JSON.parse(rawBible)
        bible.value = d.rules  || []
        nextId      = d.nextId || 1
      }
      const rawActive = localStorage.getItem(ACTIVE_KEY)
      if (rawActive) {
        activeRules.value = JSON.parse(rawActive) || []
        const maxId = activeRules.value.reduce((m, r) => Math.max(m, r.id || 0), 0)
        if (maxId >= nextId) nextId = maxId + 1
      }
    } catch { /* ignore */ }
  }

  _restore()

  return { bible, activeRules, addRule, activateFromBible, removeActiveRule, clearActive, randomFromBible }
})
