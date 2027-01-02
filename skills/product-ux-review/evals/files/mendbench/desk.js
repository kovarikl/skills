function itemLink(item) {
  return element("a", { href: `#/item/${item.id}` }, `${item.id}. ${item.name}`);
}

function itemList(items) {
  return element("ul", { className: "cards" }, ...items.map((item) => element(
    "li", {}, element("h2", {}, itemLink(item)), element("p", {}, `${item.stage} · ${item.owner.name}`),
  )));
}

function showToday() {
  const waiting = store.inStage("Checked in");
  showPage(
    "Today",
    waiting.length
      ? element("p", { className: "lead" }, `${waiting.length} waiting for diagnosis`)
      : element("p", { className: "lead done" }, "✓ Everything is done for today"),
    waiting.length ? itemList(waiting) : element("p", {}, "No items are waiting."),
    element("p", {}, element("a", { href: "#/check-in" }, "Check in an item")),
  );
}

function showItems(stage) {
  const items = stage ? store.inStage(stage) : store.state.items;
  const links = ["", ...STAGES].map((name) => {
    const count = name ? store.inStage(name).length : store.state.items.length;
    const link = element("a", { href: name ? `#/items/${encodeURIComponent(name)}` : "#/items" }, `${name || "All"} (${count})`);
    if (name === stage) link.setAttribute("aria-current", "true");
    return link;
  });
  showPage(
    "Items",
    element("nav", { "aria-label": "Filter by stage" }, ...links),
    items.length ? itemList(items) : element("p", {}, "No items at this stage."),
  );
}

function showCheckIn() {
  const name = text({ required: true, autocomplete: "off" });
  const phone = element("input", { type: "tel", required: true, autocomplete: "off" });
  const address = text({ required: true, autocomplete: "off" });
  const item = text({ required: true });
  const mains = element("input", { type: "checkbox", id: "mains" });
  const problem = element("textarea", { required: true, rows: 3 });
  const error = element("p", { className: "error", role: "alert" });
  const form = element(
    "form", { noValidate: true },
    field("Party name", name), field("Contact no.", phone), field("Address", address),
    field("Asset", item, "Enter the asset designation"),
    element("div", { className: "check" }, mains, element("label", { htmlFor: "mains" }, "Class I/II mains")),
    field("Presenting symptom", problem),
    error, button("Submit record"),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      error.textContent = "Validation failed.";
      form.querySelector(":invalid").focus();
      return;
    }
    const id = store.checkIn({
      name: item.value, mains: mains.checked, problem: problem.value,
      owner: { name: name.value, phone: phone.value, address: address.value },
    });
    showPage(
      "Record created",
      element("p", {}, `${item.value} is ticket ${id}. Give the owner this link so they can follow progress:`),
      element("p", {}, element("a", { href: `#/ticket/${id}` }, `${location.host}/#/ticket/${id}`)),
      element("p", {}, element("a", { href: "#/today" }, "Back to today")),
    );
    document.getElementById("main").focus();
    announce(`Ticket ${id} created`);
  });
  showPage("Check in", form);
}

// The owner opens this page from the link on the ticket. No sign-in is needed.
function showTicket(id) {
  const item = store.item(id);
  if (!item) {
    showPage("Ticket not found", element("p", {}, "Check the number on your ticket."));
    return;
  }
  showPage(
    `Ticket ${item.id}: ${item.name}`,
    element("p", { className: "lead" }, item.stage),
    element("p", {}, `Owner: ${item.owner.name}, ${item.owner.phone}, ${item.owner.address}`),
    element("p", {}, `Problem: ${item.problem}`),
    item.notes ? element("p", {}, `Workshop notes: ${item.notes}`) : "",
  );
}
