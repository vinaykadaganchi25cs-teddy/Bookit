# Shared booking API

The browser and API share one origin. POST requests require that origin and JSON. The HttpOnly cookie holds an opaque session identifier. Sign-in codes expire after ten minutes and sessions after eight hours.

| Route | Purpose |
| --- | --- |
| POST /api/auth/email | Send email, role and an empty code to request a code. Repeat in the same browser with the received code. |
| GET /api/auth/google?role=customer | Start Google authorization. The server checks callback state and verified identity. |
| GET /api/state | Read your user and calendar snapshot. Other customers' contact details and pass codes are omitted. |
| POST /api/action | Send an action name and positional arguments. The server validates the request and calculates status. |
| GET /api/pass/:code | Admin only. Returns validity and the associated booking identifier for an approved pass. |
| POST /api/logout | Send an empty JSON object to revoke the current session. |

## Example request

```json
{
  "action": "createBooking",
  "args": [{
    "bookedHallId": "hall-town-hall",
    "eventDateType": "full",
    "eventDate": "2030-02-01",
    "eventName": "Community meetup",
    "eventManager": "Guest",
    "organizingClub": "Example Club",
    "phoneNumber": "1234567890",
    "guestCount": 30
  }]
}
```

Admins can also use `approveBooking` with a booking ID, `rejectBooking` with an ID and reason, and the venue and maintenance operations defined in [state.mjs](../server/civic/state.mjs). A failed action returns HTTP 409 and an error message. Reload the snapshot before retrying. A missing session returns 401.

## How a write works

```mermaid
sequenceDiagram
    participant Browser
    participant API
    participant MongoDB
    Browser->>API: Submit action with session
    API->>MongoDB: Read session and calendar version
    API->>API: Validate role, dates, capacity and conflicts
    API->>MongoDB: Replace calendar if version still matches
    MongoDB-->>API: Saved or changed
    API-->>Browser: Filtered state after save or conflict after recheck
```

The API retries competing writes up to five times. The browser polls every 15 seconds. One document contains the pilot calendar, so document size and write contention limit scale. Notifications are best effort. Prices are illustrative and the API does not certify payment.
