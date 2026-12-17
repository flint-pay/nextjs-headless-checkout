# Working on checkout

- Use Node.js 24 or later. Run `npm ci`, `npm run check`, and `npm run build` here. The unit tests use local fixtures and require no keys.
- Follow the App Router structure in `src/app/`. Keep checkout behavior in `src/components/checkout/` and Flint calls in `src/server/`. Change buyer-facing text in `src/shared/copy.ts`.
- Keep the SDK pinned and preserve sandbox checks, session ownership, CSRF protection, reward verification, and payment idempotency. Use `src/server/flint/auth.ts` for credentials. Never expose keys or checkout tokens to client components.
- Use synthetic data. Never commit `.env`, SQLite files, captures, or payment details. Setup contacts Flint. Both `--apply` and `--check` write to a sandbox. Leave them out of local tests and CI.
