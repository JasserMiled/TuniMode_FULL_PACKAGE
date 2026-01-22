# TuniMode Backend

Backend Node.js/Express + PostgreSQL pour la marketplace TuniMode.

## Stack (support/admin panel)

- Backend: Node.js + Express + PostgreSQL (pg)
- Frontend: Next.js (React)

## Installation

npm install

Copier .env.example en .env et configurer au minimum :

- DATABASE_URL
- SESSION_SECRET (clé forte pour signer les cookies de session)
- FRONTEND_ORIGIN (URL complète du front en production)
- CORS_ORIGINS (liste des origines autorisées, séparées par des virgules)
- REDIS_URL (recommandé en production pour stocker les sessions ; sans cela, un MemoryStore non persistant est utilisé en dev)
- SESSION_NAME (optionnel, nom du cookie de session)
- JSON_BODY_LIMIT (optionnel, ex: 1mb)

Créer la base PostgreSQL puis exécuter :

psql -d tunimode -f sql/tunimode_schema.sql

Si vous avez l'erreur « relation \"reviews\" does not exist », exécutez en complément :

psql -d tunimode -f sql/create_reviews_table.sql

## Lancement

npm run dev

API sur http://localhost:8080 (configurable via PORT)

## Support/Admin panel API (Gestion)

Endpoints sécurisés pour l’exploration de tables (whitelist, colonnes sensibles cachées) :

- `GET /api/admin/support/metadata` : retourne les tables/colonnes autorisées (issu de `information_schema`).
- `GET /api/admin/support/data` : données paginées + tri + recherche (pas de `SELECT *`).

Le contrôle d’accès repose sur les rôles définis dans `src/config/supportPanel.js` et les
colonnes sensibles sont filtrées avant tout accès aux données.
