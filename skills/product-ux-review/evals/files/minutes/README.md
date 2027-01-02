# Minutes

Minutes turns rough meeting notes into a summary that the committee of a small association can send to its members. The secretary types notes during the meeting and asks the assistant for a summary.

## Rules

- A meeting is a `draft` until the assistant has summarized it. Then it is `reviewed`.
- Each attendee gets their own version of the summary, so summarizing uses one credit per attendee. The association buys 40 credits a year.
- The original notes are always kept. They can be edited at any time.
- Summaries can be switched off in Settings. Notes work without them.

## Running

Plain HTML, CSS and JavaScript with no build step and no backend. The assistant is simulated: `assistant.js` returns fixed text for each example meeting, so the quality of its language model cannot be judged. The credits are not real.

## Files

- `store.js`: data, credits and settings
- `assistant.js`: simulated assistant
- `app.js`: pages
