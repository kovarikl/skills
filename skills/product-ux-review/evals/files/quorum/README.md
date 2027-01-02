# Quorum

Quorum is the secretary's screen for member votes in a housing cooperative with 42 members. Members vote on their own page, which is not part of this app. The secretary follows turnout and closes each vote.

## Rules from the cooperative's statutes

- A vote counts only if at least 22 of the 42 members have voted. Otherwise the motion fails.
- Nobody, including the secretary, sees interim results. In 2019 the board saw early totals and lobbied members, and the vote had to be repeated.
- The secretary closes each vote by hand at the members' meeting. A closed vote cannot be reopened, and its result goes to all members at once.
- There are two to four votes a year.

## Running

Plain HTML, CSS and JavaScript with no build step. This copy is a demo: all data is fictional and stays in the browser. In the live version the server saves the closing and emails the result before the page confirms it.

## Files

- `store.js`: data and rules
- `app.js`: the page and the closing dialog
