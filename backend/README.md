# TuniMode Backend

Backend Node.js/Express + PostgreSQL pour la marketplace TuniMode.

## Installation

npm install

Copier .env.example en .env et ajuster DATABASE_URL + JWT_SECRET.
Définir CORS_ORIGINS (URLs autorisées, séparées par des virgules) et JSON_BODY_LIMIT (par exemple 1mb) si nécessaire.

Créer la base PostgreSQL puis exécuter :

psql -d tunimode -f sql/tunimode_schema.sql

Si vous avez l'erreur « relation \"reviews\" does not exist », exécutez en complément :

psql -d tunimode -f sql/create_reviews_table.sql

## Lancement

npm run dev

API sur http://localhost:4000
