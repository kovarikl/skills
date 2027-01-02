function showItem(id) {
  const item = store.item(id);
  if (!item) {
    showPage("Item not found", element("p", {}, element("a", { href: "#/items" }, "See all items")));
    return;
  }
  const notes = element("textarea", { rows: 3, value: item.notes });
  const notesForm = element("form", {}, field("Notes", notes), button("Save notes"));
  notesForm.addEventListener("submit", (event) => {
    event.preventDefault();
    store.update(item.id, { notes: notes.value });
    announce("Notes saved");
  });

  const facts = [
    `Owner: ${item.owner.name}, ${item.owner.phone}`,
    `Problem: ${item.problem}`,
    item.fault ? `Fault: ${item.fault}` : "",
    item.repairer ? `Repairer: ${item.repairer}` : "",
  ].filter(Boolean);

  showPage(
    `${item.id}. ${item.name}`,
    element("p", { className: item.stage === "Repaired" ? "lead done" : "lead" }, item.stage === "Repaired" ? "✓ Repaired and ready to go" : item.stage),
    element("ul", {}, ...facts.map((fact) => element("li", {}, fact))),
    nextStep(item),
    notesForm,
  );
}

function nextStep(item) {
  if (item.stage === "Checked in") return diagnosisForm(item);
  if (item.stage === "In repair") {
    return button("Mark as repaired", () => {
      store.update(item.id, { stage: "Repaired" });
      go(`#/item/${item.id}`, `${item.name} marked as repaired`);
    });
  }
  if (item.stage === "Repaired") {
    return button("Hand back to owner", () => {
      store.update(item.id, { stage: "Handed back" });
      go(`#/item/${item.id}`, `${item.name} handed back`);
    });
  }
  return element("p", {}, "This item is finished.");
}

function diagnosisForm(item) {
  const ownerName = text({ required: true });
  const ownerPhone = element("input", { type: "tel", required: true });
  const itemName = text({ required: true });
  const category = choice(CATEGORIES);
  const weight = element("input", { type: "number", min: "0", step: "0.1", required: true });
  const fault = element("textarea", { required: true, rows: 3 });
  const form = element(
    "form", {},
    element("h2", {}, "Diagnosis"),
    field("Owner name", ownerName), field("Owner phone", ownerPhone), field("Item name", itemName),
    field("Category", category), field("Weight in kg", weight), field("Fault", fault),
    button("Save and start repair"),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    store.update(item.id, {
      name: itemName.value, owner: { ...item.owner, name: ownerName.value, phone: ownerPhone.value },
      category: category.value, weight: weight.value, fault: fault.value,
      repairer: store.state.person, stage: "In repair",
    });
    go(`#/item/${item.id}`, "Diagnosis saved");
  });
  return form;
}

function showSafetyChecks() {
  const waiting = store.waitingForSafetyCheck();
  const list = element("ul", { className: "cards" }, ...waiting.map((item) => {
    const isRepairer = item.repairer === store.state.person;
    return element(
      "li", {},
      element("h2", {}, itemLink(item)),
      element("p", {}, `Repairer: ${item.repairer}`),
      isRepairer
        ? element("p", {}, "You repaired this item, so someone else must check it.")
        : button(`Record safety check for ${item.name}`, () => {
          store.update(item.id, { safetyCheckedBy: store.state.person });
          showSafetyChecks();
          announce(`Safety check recorded for ${item.name}`);
        }),
    );
  }));
  showPage("Safety checks", waiting.length ? list : element("p", {}, "✓ No items need a safety check."));
}

function showLog() {
  const item = text({ required: true });
  const category = choice(CATEGORIES);
  const weight = element("input", { type: "number", min: "0", step: "0.1", required: true });
  const repairer = text({ required: true });
  const outcome = choice(["Repaired", "Not repaired"]);
  const form = element(
    "form", {},
    element("h2", {}, "Add a finished item"),
    field("Item", item), field("Category", category), field("Weight in kg", weight),
    field("Repairer", repairer), field("Outcome", outcome), button("Add to log"),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    store.addToLog({
      item: item.value, category: category.value, weight: weight.value, repairer: repairer.value, outcome: outcome.value,
    });
    showLog();
    announce("Added to the log");
  });
  const { log } = store.state;
  const repaired = log.filter((entry) => entry.outcome === "Repaired").length;
  showPage(
    "Workshop log",
    element("p", {}, `${repaired} repaired of ${log.length} logged this month`),
    element("ul", {}, ...log.map((entry) => element("li", {}, `${entry.item} · ${entry.category} · ${entry.weight} kg · ${entry.repairer} · ${entry.outcome}`))),
    form,
  );
}
