# Aurea

Aurea is a French-language rewards and hotel discovery app built with React,
TanStack Start, and Vite.

## Run locally

Requirements: Node.js 22 or newer and npm.

```bash
npm install
npm run dev
```

The app uses an embedded PostgreSQL-compatible database for local development
when `DATABASE_URL` is not set.

## Deploy to Vercel

1. Push this repository to GitHub and import it into Vercel.
2. Set the project environment variables in Vercel before deploying.
3. Use the default build command, `npm run build`. The included Vercel
   configuration installs production dependencies; Vercel will use the
   package's build script.

For persistent production data, provide a PostgreSQL connection string as
`DATABASE_URL`. The build applies the SQL migrations in `migrations/`.
Without it, the app's embedded database is not suitable for durable production
storage.

Authentication requires your own configured OAuth broker credentials:

- `BETTER_AUTH_URL`: the deployed app's public base URL.
- `BETTER_AUTH_SECRET`: a randomly generated secret.
- `GROK_AUTH_CLIENT_ID` and `GROK_AUTH_CLIENT_SECRET`: credentials issued for
  your OAuth broker client.
- `GROK_AUTH_ISSUER`: optional; defaults to `https://auth.grok.me`.

Set `AUREA_ADMIN_EMAIL` to the email address that should receive administrator
access. Add secrets only in your deployment provider's environment-variable
settings; never commit `.env` files.

## Useful commands

```bash
npm run typecheck
npm test
npm run build
```
