# Fieldbook UX review, May

Reviewed by using the app and reading its source, before the changes in `CHANGES.md`.

## Findings

- **F1, P1. Notes are lost.** Save a note, see "Note saved", reload: the note is gone. `setNote` changes memory only. *Done when* a saved note is still there after a reload.
- **F2, P2. The cancel dialog ignores the keyboard.** Focus stays behind the dialog when it opens, Tab reaches the page underneath, Escape does nothing and focus is lost when it closes. *Done when* focus moves in, stays in, Escape closes the dialog and focus returns to the button that opened it.
- **F3, P1. The chosen role is ignored.** Every invitation is stored as an editor, even when Viewer is selected. *Done when* the stored role matches the selection.
- **F4, P1. "Invitation sent" is not true.** The app only stores a draft. *Done when* the app does not claim delivery that has not happened.

## Keep

- Undo after a cancellation, including its check that nobody has booked the item in the meantime.
- The specific message when an item is already booked that day.
