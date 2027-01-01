# Fieldbook

Fieldbook helps a small field team share equipment. A team member can see what is booked, reserve an item, leave a note for the next person and cancel a booking that is no longer needed.

## Running

The app is plain HTML, CSS and JavaScript with no build step. The server chooses the configuration and serves it as `/config.js`:

- `config.local.js` keeps all data in the browser.
- `config.live.js` also sends every change to the shared team workspace.

## Rules

- An item can have one active booking per day.
- Canceling releases the item. The person who canceled can undo it.
- Notes stay with the booking so the next person can read them.
- Only admins can invite people. An invitation starts as a `draft` until it is delivered.
- Viewers can see bookings. Editors can also create, change and cancel them.

## Files

- `store.js`: data and rules
- `bookings.js`: booking list, notes, cancellation and new bookings
- `team.js`: members and invitations
- `app.js`: routing and shared helpers
