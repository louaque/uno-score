# 🎴 UNO Score Counter

Application web progressive (PWA) pour compter les scores au jeu UNO.
Fonctionne sur mobile et navigateur, installable sur l'écran d'accueil.

## ✨ Fonctionnalités

- Ajout / suppression de joueurs
- Saisie des scores manche par manche
- Calcul automatique des totaux
- Seuil de victoire configurable (défaut : 500 pts)
- Mode "score max gagne" ou "score min gagne"
- Persistance via `localStorage` (reprise après fermeture)
- Installable sur mobile (PWA)

## 🚀 Démarrage rapide

### Prérequis
- [Node.js](https://nodejs.org/) v18+

### Installation
```bash
npm install
npm run dev
```

L'app sera disponible sur **http://localhost:5173**

### Build production
```bash
npm run build
npm run preview
```

## 🌐 Déploiement gratuit

| Plateforme | Commande |
|---|---|
| Vercel | `vercel deploy` |
| Netlify | drag & drop du dossier `dist/` |
| GitHub Pages | via GitHub Actions |

## 🏗️ Stack technique

- **Vue 3** – Composition API
- **Vite** – build tool
- **Pinia** – state management
- **vite-plugin-pwa** – PWA (cache, manifest, icônes)
- **localStorage** – persistance locale, pas de backend
