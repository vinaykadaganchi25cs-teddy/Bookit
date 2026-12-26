# Shared portal

Use Node.js 24 or 26. Run `npm run setup` from the repository root. Copy [the template](.env.example) to `server/.env`. Keep this file private.

1. Set DATABASE to a dedicated MongoDB database. Use CLIENT_URL=http://localhost:3000 for Vite development. Set ADMIN_EMAIL to the exact lower-case mailbox permitted to sign in as admin.
2. For email codes and notifications, set SMTP_HOST, SENDER_EMAIL and SENDER_PASSWORD for an authorized test mailbox supporting TLS on port 465. For Google sign-in, set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET and register the exact CLIENT_URL followed by /api/auth/callback. Use Gmail or a verified Workspace account. Configure at least one provider.
3. Start MongoDB and run `npm --prefix server run portal`. In a second terminal create `client/.env.local` with the line `VITE_SHARED=true` and run `npm start`. Open localhost:3000. Leave the email code blank to request one. Restart after changing environment files.
4. For a single-origin preview set CLIENT_URL=http://localhost:5000, update the OAuth callback, build with `npm run build` while shared mode is enabled, restart the portal and open port 5000. Remove the shared flag and rebuild to return to the browser demo. Run the full test suite with the flag unset.

Alternatively, configure the same provider settings and run `docker compose --profile shared up --build` with Compose 2.24 or newer. This profile uses localhost:5000, a private MongoDB service and a persistent volume. Use `docker compose --profile shared down` to stop it. Do not expose the database to the public network.

Read the [API guide](../docs/API.md) and [pilot limits](../docs/PILOT.md) before inviting testers.

## Legacy institution API

This independent service retains the earlier institution-based approval workflow. Its user roles and email links differ from the browser demo. Starting it will not synchronize demo bookings.

1. Install dependencies with `npm --prefix server ci` from the repository root.
2. Copy [the environment template](.env.example) to `server/.env`. Use an isolated development MongoDB database and generate separate private values for `SECRET_KEY` and `ADMIN_KEY`. Set `CLIENT_URL` to the trusted frontend origin. Use a test mailbox for sender credentials and admin notifications.
3. Start MongoDB, then run `npm --prefix server start`. Use a different database from the portal. The server waits for MongoDB before listening on port 5000 by default.
4. Request `GET http://localhost:5000/halls` to check the listing. Protected routes expect an Authorization header with a Bearer token issued by this API.

See the [auth](router/authRoutes.js), [hall](router/hallRoutes.js) and [booking](router/bookingRoutes.js) routers. Run `npm --prefix server test` for HTTP, session and serialization checks. These tests mock the session lookup and do not exercise live databases or email delivery.
