# ODC Connect (frontend Angular 22)

Portage de la maquette HTML/CSS. Aucune API : les données sont simulées dans le navigateur.

## Lancer

Node 22.22.3+, 24.15+ ou 26+ est requis.

    npm install
    npm start          # http://localhost:4200
    npm test -- --watch=false
    npm run build      # résultat dans dist/odc-connect/browser

En production, le serveur web doit renvoyer `index.html` pour les routes inconnues
(Nginx : `try_files $uri $uri/ /index.html;`).

## Routes

| Route | Écran |
|---|---|
| `/connexion` | Connexion |
| `/inscription`, `/verification` | Inscription et code OTP |
| `/mot-de-passe-oublie`, `/mot-de-passe-oublie/verification`, `/nouveau-mot-de-passe` | Récupération |
| `/participant` | Espace participant (compte validé et connecté) |
| `/admin` | Administration (**non protégée**, comme dans la maquette) |

## Parcours de démonstration

1. Créer un compte, saisir le code affiché à l'écran.
2. Ouvrir `/admin` et valider le compte.
3. Se connecter.

## Organisation

    src/app/core/          modèles, services, guards
    src/app/auth/          6 écrans d'authentification
    src/app/participant/   espace participant
    src/app/admin/         tableau de bord administrateur

Pour brancher l'API Spring Boot, remplacer le contenu des services de `core/`
(`auth`, `otp`, `offers`, `participants`, `account-store`). Ils sont aujourd'hui
synchrones : les composants devront être adaptés aux réponses asynchrones.

La photo du panneau de gauche est à déposer dans `public/images/auth-photo.jpg`.
