# ODC Connect (frontend Angular 22)

Portage de la maquette HTML/CSS. Les données passent par l'API Spring Boot
(`odc-connect-backend`, port 8080).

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
| `/` | Accueil (présentation, inscription, contacts) |
| `/connexion` | Connexion |
| `/inscription`, `/verification` | Inscription et code OTP |
| `/mot-de-passe-oublie`, `/mot-de-passe-oublie/verification`, `/nouveau-mot-de-passe` | Récupération |
| `/participant` | Espace participant (compte connecté, non révoqué) |
| `/admin` | Administration (compte administrateur de l'API) |

## Comptes participants

Un compte est actif dès l'inscription : ODC ne le valide pas. L'administration peut consulter son
détail, révoquer son accès et le rétablir.

## Organisation

    src/app/components/     un dossier par composant : .ts, .html, .spec.ts, .css
    src/app/models/         interfaces (*.model.ts)
    src/app/data/           données de démonstration (*.mock.ts)
    src/app/services/       accès aux données et règles métier
    src/app/guards/         protection des routes
    src/app/interceptors/   ajout du jeton aux appels de l'API
    src/app/utils/          fonctions sans état

Les styles d'un écran sont dans le `.css` de son composant principal (`auth-layout`,
`participant-dashboard`, `admin-dashboard`) ; ses sous-composants n'en ont pas.

Nouveau composant : `npx ng generate component components/nom-du-composant`.

La photo du panneau de gauche est à déposer dans `public/images/auth-photo.jpg`.
