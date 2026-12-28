# Tests de bout en bout

```bash
npm install
npm run e2e                               # toute la suite (environ 3 minutes)
npx playwright test offers                # un seul fichier
npx playwright show-report                # rapport de la dernière exécution
E2E_SHOW_GAPS=1 npx playwright test known-gaps   # détail des manques connus
```

Prérequis : Docker, Google Chrome, et le dépôt `odc-connect-backend` à côté de celui-ci.
Les ports 14200 et 18080 doivent être libres.

Les tests démarrent leur propre base (en mémoire, vide à chaque fois) et leur propre backend :
les données de développement ne sont pas touchées. `E2E_KEEP=1` garde cet environnement après les tests.

`known-gaps.e2e.ts` décrit ce qui ne marche pas encore : ces tests sont attendus en échec.
Quand l'un d'eux se met à réussir, Playwright le signale : retirer alors son appel à `knownGap`.
