# React client

Follow the [root quick start](../README.md#run-the-demo). Run commands below from the repository root.

| Change | Start here |
| --- | --- |
| Routes, navigation and role-specific views | [App.jsx](src/App.jsx) |
| Session, bookings, approvals and storage keys | [BookItContext.jsx](src/context/BookItContext.jsx) |
| Sample venues and initial requests | [seedData.js](src/data/seedData.js) |
| Date ranges, conflicts and recommendations | [bookingLogic.js](src/utils/bookingLogic.js) |
| Calendar display | [CalendarView.jsx](src/components/CalendarView.jsx) |

The demo provider loads each collection from browser storage, falling back to seed data. If you edit seed data, use a fresh browser profile to see the changes. When storage is blocked, changes may disappear on refresh.

The [shared booking actions](src/utils/actions.mjs) serve both the demo and API. Use `npm --prefix client test -- bookingLogic` for targeted checks. Run `npm --prefix client run lint` to check JSX and JavaScript.

Vite forwards /api to the loopback API on port 5000 in development. Shared mode requires VITE_SHARED=true when starting or building the client. Vite variables are public. See the [security policy](../SECURITY.md).
