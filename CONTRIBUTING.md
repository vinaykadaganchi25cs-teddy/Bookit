# Contributing to Book It

For bugs, include the route, portal role, Node and browser versions, reproduction steps, expected result and observed result. Use the [issue templates](.github/ISSUE_TEMPLATE). Report security concerns [privately](SECURITY.md).

## Develop locally

Fork the repository and create a topic branch from the latest main branch. Use Node.js 24 or 26. Run these commands from the project root.

```sh
npm --prefix client ci
npm --prefix server ci
npm start
```

Follow the [demo walkthrough](README.md#run-the-demo). For API work, read the [server setup](server/README.md). Keep generated builds, credentials and local data out of commits.

## Verification

Run `npm run setup` for a clean install of both packages. Install Chromium once with `npm --prefix client exec -- playwright install chromium`, or set BROWSER_CHANNEL=chrome for installed Chrome. Run `npm run verify` with ports 4181 and 4183 free. This runs lint, unit tests, a production build, desktop and mobile checks, a MongoDB concurrency check and a shared browser flow with a fake mailbox. The integration tests download MongoDB 8.0.12 on first use. Allow disk space for that download. No provider credentials are needed.

Follow the [code of conduct](CODE_OF_CONDUCT.md). Format edited files with Prettier and avoid unrelated formatting changes.

## Before opening a pull request

- Run `npm test`, `npm run build` and `git diff --check`. Include a regression test for a bug fix.
- For booking changes, check adjacent times, maintenance dates, different halls and seat collisions. Confirm customer and admin views agree after reloading in the same browser.
- For visible changes, compare desktop and narrow layouts. Attach screenshots with fictional data and no payment codes.
- Update the appropriate lockfile when changing dependencies. Review `npm --prefix client audit` and `npm --prefix server audit` and explain any new findings.
- Describe the problem, proposed change, checks performed and any untested paths. Link related issues and credit third-party work with its source and license.
