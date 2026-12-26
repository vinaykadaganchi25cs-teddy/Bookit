# Book It

Book It is a React application for finding and booking community halls and theatre seats in Bengaluru. Try a booking as a customer, then switch to the admin portal in the same browser to see how requests and maintenance affect availability.

![Bengaluru hall finder with PIN code and distance filters](screenshots/halls.png)

## Run the demo

Use Node.js 24 or 26 and npm. From a terminal, run

```sh
git clone https://github.com/vinaykadaganchi25cs-teddy/Bookit.git
cd Bookit
npm --prefix client ci
npm start
```

Open [the sign-in page](http://localhost:3000/login). The [landing page](http://localhost:3000/) includes a scroll-driven introduction. The demo loads sample data locally and needs no MongoDB instance, API keys or email account.

| Portal | Example email | Demo code | Try this |
| --- | --- | --- | --- |
| Customer | guest@example.com | demo | Search near 560011, inspect a hall and check the calendar. |
| Admin | admin@bookit-civic.in | BookIt@2026 | Review requests, edit venues and schedule maintenance. |

**Use fictional details only.** Both sign-in options are simulations. Checkout is simulated in both modes. The QR contains a demo reference. Never enter real payment details.

## Explore the booking rules

- Search community halls by distance and compare layouts. Two half-day bookings can meet at the same time boundary.
- Select a theatre showtime and seats. The same seat can be booked for a different show.
- Check a venue on the calendar. Maintenance includes both the start and end dates.
- Review competing requests in the admin portal. Check the result under My Bookings after returning to the customer portal.

![Hall availability calendar with booking and maintenance information](screenshots/calendar.png)

In demo mode the browser stores the session, venues, bookings and maintenance in local storage. Reloading preserves changes. Separate browsers do not synchronize. Use a fresh browser profile for a clean demo.

## Try shared booking

For a private multi-user pilot, follow the [MongoDB and sign-in guide](server/README.md). Shared mode uses an Express API, email codes or Google sign-in, and a server-side check before each approval. It starts with the sample venues and an empty calendar. Demo bookings stay in your browser.

For a containerized demo with Docker Compose, run `docker compose --profile demo up --build` and open [localhost:3000](http://localhost:3000). Run only one demo server on that port at a time.

## Development

From the repository root, after installing the client, run

```sh
npm --prefix server ci
npm test
npm run build
```

The unit tests run without a database. See [verification instructions](CONTRIBUTING.md) for the browser and MongoDB suites. The production build goes to `client/build/`. A static host must serve `index.html` for client routes such as `/calendar`.

Explore the [client guide](client/README.md), [API and architecture](docs/API.md), [pilot roadmap](docs/PILOT.md) and [changelog](CHANGELOG.md).

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the review checklist and [SECURITY.md](SECURITY.md) for private reporting and deployment limits.

## Credits and license

The original README credits [@siddharth9300](https://github.com/siddharth9300). This repository retains the [GNU General Public License v3](LICENSE). Third-party names and logos belong to their respective owners.
