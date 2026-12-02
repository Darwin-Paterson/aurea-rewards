# Aurea

Aurea est une application de récompenses et de découverte d'hôtels, conçue avec
React, TanStack Start et Vite.

## Lancer le projet en local

Prérequis : Node.js 22 ou une version ultérieure, ainsi que npm.

```bash
npm install
npm run dev
```

Pour le développement local, si `DATABASE_URL` n'est pas définie, l'application
utilise une base de données intégrée compatible avec PostgreSQL.

## Déployer sur Vercel

1. Envoyez ce dépôt sur GitHub, puis importez-le dans Vercel.
2. Avant le déploiement, configurez les variables d'environnement du projet dans
   Vercel.
3. Utilisez la commande de compilation `npm run build`. La configuration fournie
   pour Vercel installe les dépendances de production et utilise le script de
   compilation du projet.

Pour conserver les données en production, définissez `DATABASE_URL` avec
l'adresse de connexion à une base PostgreSQL. La compilation applique les
migrations SQL du dossier `migrations/`. Sans cette variable, la base intégrée
à l'application ne convient pas au stockage durable en production.

L'authentification nécessite les identifiants de votre propre client auprès
d'un courtier OAuth configuré :

- `BETTER_AUTH_URL` : l'adresse publique de l'application déployée.
- `BETTER_AUTH_SECRET` : une clé secrète générée aléatoirement.
- `GROK_AUTH_CLIENT_ID` et `GROK_AUTH_CLIENT_SECRET` : les identifiants fournis
  pour votre client auprès du courtier OAuth.
- `GROK_AUTH_ISSUER` : facultative ; sa valeur par défaut est
  `https://auth.grok.me`.

Définissez `AUREA_ADMIN_EMAIL` avec l'adresse courriel qui doit bénéficier des
droits d'administration. Ajoutez les secrets uniquement dans les paramètres de
variables d'environnement de votre hébergeur ; ne transmettez jamais de fichier
`.env` au dépôt.

## Commandes utiles

```bash
npm run typecheck
npm test
npm run build
```
