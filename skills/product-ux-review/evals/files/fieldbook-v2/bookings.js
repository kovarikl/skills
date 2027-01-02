function showBookings() {
  const all = store.state.bookings;
  const visible = all
    .filter((booking) => booking.status === "active")
    .sort((a, b) => a.date.localeCompare(b.date));

  const list = element("ul", { className: "cards" }, ...visible.map(bookingCard));
  const empty = element("p", {}, "No upcoming bookings. ", element("a", { href: "#/new" }, "Book an item"));
  showPage(
    element("h1", {}, `Upcoming bookings (${all.length})`),
    visible.length ? list : empty,
  );
}

function bookingCard(booking) {
  const noteId = `note-${booking.id}`;
  const note = element("input", { id: noteId, value: booking.note });
  const form = element(
    "form", {},
    element("label", { htmlFor: noteId }, "Note for the next person"),
    note,
    element("button", { type: "submit", "aria-label": `Save note for ${booking.item}` }, "Save note"),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    store.setNote(booking.id, note.value);
    announce("Note saved");
  });

  const cancel = element("button", { type: "button", "aria-label": `Cancel booking for ${booking.item}` }, "Cancel booking");
  cancel.addEventListener("click", () => openCancelDialog(booking));

  return element(
    "li", {},
    element("h2", {}, booking.item),
    element("p", {}, `${formatDate(booking.date)} · ${booking.person}`),
    form,
    cancel,
  );
}

function openCancelDialog(booking) {
  const confirm = element("button", { type: "button", className: "danger" }, "Cancel booking");
  const keep = element("button", { type: "button" }, "Keep booking");
  const overlay = element(
    "div", { className: "overlay" },
    element(
      "div", { className: "dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "dialog-title" },
      element("h2", { id: "dialog-title" }, `Cancel ${booking.item}?`),
      element("p", {}, `The ${booking.item.toLowerCase()} will be free for others on ${formatDate(booking.date)}.`),
      keep,
      confirm,
    ),
  );

  keep.addEventListener("click", () => overlay.remove());
  confirm.addEventListener("click", () => {
    store.setBookingStatus(booking.id, "canceled");
    overlay.remove();
    showBookings();
    const undo = element("button", { type: "button" }, "Undo");
    undo.addEventListener("click", () => {
      if (store.isTaken(booking.item, booking.date)) {
        announce(`${booking.item} has been booked again for that day, so the cancellation cannot be undone.`);
        return;
      }
      store.setBookingStatus(booking.id, "active");
      showBookings();
      announce("Booking restored");
    });
    announce(`${booking.item} booking canceled.`, undo);
  });
  document.body.append(overlay);
  keep.focus();
}

function showNewBooking() {
  const item = element("select", { id: "item" }, ...store.state.items.map((name) => element("option", {}, name)));
  const date = element("input", { id: "date", type: "date", min: dayFromNow(0), "aria-describedby": "date-error" });
  const error = element("p", { id: "date-error", className: "error" });
  const form = element(
    "form", { noValidate: true },
    element("label", { htmlFor: "item" }, "Item"), item,
    element("label", { htmlFor: "date" }, "Date"), date, error,
    element("button", { type: "submit" }, "Book item"),
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let problem = "";
    if (!date.value) problem = "Choose a date.";
    else if (date.value < dayFromNow(0)) problem = "Choose today or a later date.";
    else if (store.isTaken(item.value, date.value)) problem = `${item.value} is already booked that day. Choose another date or item.`;

    error.textContent = problem;
    date.setAttribute("aria-invalid", String(Boolean(problem)));
    if (problem) {
      date.focus();
      return;
    }
    store.addBooking(item.value, date.value);
    const message = `${item.value} booked for ${formatDate(date.value)}.`;
    history.pushState(null, "", "#/bookings");
    route();
    announce(message);
  });
  showPage(element("h1", {}, "New booking"), form);
}
