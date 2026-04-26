# Calisthenie Tracker

Application web React + Vite + Tailwind pour suivre les performances de calisthenie.

## Fonctionnalites

- Liste des exercices fournis: pompes max, tractions max, dips max, L-sit, chaise, gainages, squat, hollow hold.
- Ajout d'une performance avec date, valeur, unite et commentaire.
- Tableau de bord des records personnels.
- Historique des sessions groupees par date.
- Graphique SVG simple de progression par exercice.
- Stockage isole dans `src/modules/storage.js`, pret a remplacer par un adaptateur Supabase.

## Lancement

```bash
npm install
npm run dev
```

L'application sera disponible sur l'URL affichee par Vite.
