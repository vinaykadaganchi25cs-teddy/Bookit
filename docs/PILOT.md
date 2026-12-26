# Pilot and release roadmap

## First session

1. Ask a venue coordinator to choose one sample hall and two fictional requests. Obtain permission before documenting feedback.
2. Start in demo mode. Submit overlapping requests and review both from the admin queue in the same browser. Confirm only one can be approved.
3. For separate users, follow the [shared setup](../server/README.md). Test with dedicated accounts and confirm that the team controls the admin mailbox. Keep the trial private.
4. Add a maintenance block on a different date. Ask a customer to find the next available slot, then verify the approved pass through the [API](API.md).
5. Collect feedback using the pilot issue template. Record the task, where it became difficult, the fix and the outcome after retesting. Remove personal data.

## Before wider use

- Decide who handles support, retention, backups, incident response and access removal. Test a restore on an isolated database.
- Validate real venue schedules, accessibility, seat maps and prices with the venue. All seed values are examples.
- Replace the single-document calendar before reaching MongoDB's document limit. Review privacy, time zones, stale sessions, delivery failures and load under concurrent users.
- Do not rely on checkout or passes for real payments or admission. The current system is a trial.

## Evidence for a future maintainer application

Keep links to reviewed pull requests, user-reported issues, tagged releases and fixes. With permission, describe who used Book It, which workflow they relied on and what support you provided. Label pilot results separately from production adoption. Explain your own work and credit upstream authors.

For a release, verify a clean checkout, review the dependency audit, move completed entries from Unreleased to a dated version, then review the proposed tag and release notes before publishing. Use a major version for incompatible changes, minor for compatible features and patch for fixes.
