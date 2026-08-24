# Bercail — Backend (Phase 1 : comptes membres + badge)

Cette première brique gère : l'inscription des membres, la connexion, et la
génération du badge numérique avec QR code vérifiable.

## Ce qui est inclus

- `POST /auth/inscription` — crée un compte membre, renvoie un numéro de
  membre et un jeton de connexion
- `POST /auth/connexion` — connexion par téléphone + mot de passe
- `GET /membres/moi` — profil du membre connecté
- `GET /membres/moi/badge` — badge avec QR code (image encodée, prête à afficher)
- `POST /membres/verifier-badge` — pour l'équipe d'accueil : vérifie un badge scanné

## Mise en route

Prérequis : Node.js (version 18 ou plus) et PostgreSQL installés.

```bash
# 1. Installer les dépendances
npm install

# 2. Créer la base de données
createdb bercail

# 3. Copier et remplir les variables d'environnement
cp .env.example .env
# → ouvrez .env et renseignez DATABASE_URL et JWT_SECRET

# 4. Appliquer le schéma de base de données
npm run migrate

# 5. Démarrer le serveur en développement
npm run dev
```

Le serveur démarre sur `http://localhost:3000`.

## Tester rapidement

```bash
# Créer un compte
curl -X POST http://localhost:3000/auth/inscription \
  -H "Content-Type: application/json" \
  -d '{"nom_complet":"Grace Adjovi","telephone":"+22997000000","mot_de_passe":"motdepasse123"}'

# La réponse contient un "jeton" à réutiliser pour les routes protégées :
curl http://localhost:3000/membres/moi \
  -H "Authorization: Bearer VOTRE_JETON_ICI"
```

## Où l'héberger

Pour un budget associatif, des options simples et peu coûteuses :
- **Render** ou **Railway** : hébergement de l'API + base PostgreSQL incluse,
  gratuit ou quelques dollars/mois pour ce volume de trafic
- Éviter l'auto-hébergement au départ — la maintenance (sécurité, sauvegardes)
  prend du temps que vous n'avez probablement pas en interne

## Prochaines étapes (dans l'ordre recommandé)

1. **Cotisations** — brancher un agrégateur de paiement (Kkiapay ou PayDunya
   pour Mobile Money + carte en un seul contrat) et créer une table
   `cotisations` liée à chaque membre
2. **WhatsApp** — créer un compte WhatsApp Business API (Meta Cloud API ou
   360dialog), et déclencher l'envoi automatique du lien d'invitation du
   groupe dès l'inscription validée
3. **Prière en direct** — intégrer un service de streaming (Mux ou Agora) et
   un chat en direct par WebSocket

Dites-moi quand vous voulez attaquer les cotisations, et on branche le vrai
paiement Mobile Money sur ce même backend.
