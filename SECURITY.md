# Security

## Report a concern privately

Use [GitHub private vulnerability reporting](https://github.com/vinaykadaganchi25cs-teddy/Bookit/security/advisories/new) if enabled. If unavailable, open a public issue asking for a private contact channel without describing the vulnerability.

Include the affected commit, component, expected behavior, observed impact and a minimal local reproduction with fictional data. Omit passwords, tokens, payment details and personal information.

## Demo boundaries

- In demo mode the browser controls roles and booking state. Anyone with access to the browser can change them. Demo codes are public. Neither sign-in flow verifies a Google account.
- Use fictional data. Checkout is simulated in both modes. A ticket or confirmation screen does not establish a payment.
- Keep development servers local. Use HTTPS for shared hosting. Limit sign-in attempts at the edge and review session handling and mailbox permissions before inviting users. Do not use production credentials or customer records.
- The legacy institution API needs a review of role permissions, record ownership and account recovery before public use. The configured CORS origin controls browser access and cannot enforce these permissions.
- Keep secrets in the server environment. Rotate exposed credentials promptly. Never place secrets in client environment variables or screenshots.

## Dependency review

Run `npm --prefix client audit` and `npm --prefix server audit` after clean installs. Review advisories before release. Record the lockfile and date with each assessment. An empty audit does not establish application security.
