# Mendbench

Mendbench runs the desk and workbenches of a volunteer repair workshop. People bring in broken household things, volunteers repair them for free, and owners pay only for parts.

## How it works

1. **Check in.** Reception records the owner and the item, and gives the owner a ticket link.
2. **Diagnose.** A repairer writes down the fault and starts the repair.
3. **Repair.** The repairer marks the item as repaired.
4. **Hand back.** Reception gives the item to the owner.

Every item moves through these four steps in this order.

## Rules

- Items with a mains plug need a safety check by someone other than the repairer before they go back to the owner.
- The diagnosis form records the owner and item details again, so that each form is complete on its own.
- After each session, volunteers copy finished items into the workshop log. The council's monthly grant report is made from the log.
- Notes are free text. Use them for anything that has no field.

## Running

Plain HTML, CSS and JavaScript with no build step and no backend. All data is fictional and stays in the browser. The "Working as" menu switches between the people on duty.

## Files

- `data.js`: data and rules
- `app.js`: routing and shared helpers
- `desk.js`: today, item list, check-in and the owner's ticket page
- `bench.js`: item page, diagnosis, safety checks and the workshop log
