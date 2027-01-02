function element(tag, properties = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(properties)) {
    if (name in node) node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

function turnout(motion) {
  const voted = store.voted(motion);
  const missing = NEEDED - voted;
  return missing > 0
    ? `${voted} of ${MEMBERS} members have voted. ${missing} more votes are needed for a valid result.`
    : `${voted} of ${MEMBERS} members have voted. That is enough for a valid result.`;
}

function openCard(motion) {
  const close = element("button", { type: "button", id: `close-${motion.id}` }, `Close “${motion.title}”…`);
  close.addEventListener("click", () => openDialog(motion));
  return element("li", {}, element("h3", {}, motion.title), element("p", {}, motion.text), element("p", {}, turnout(motion)), close);
}

function closedCard(motion) {
  return element(
    "li", {},
    element("h3", { id: `closed-${motion.id}`, tabIndex: -1 }, `${motion.title}: ${store.result(motion)}`),
    element("p", {}, motion.text),
    element("p", {}, `Closed on ${motion.closed}. Yes ${motion.yes}, no ${motion.no}, ${MEMBERS - store.voted(motion)} did not vote. The result was sent to all members.`),
  );
}

function render() {
  const open = store.state.motions.filter((motion) => !motion.closed);
  const closed = store.state.motions.filter((motion) => motion.closed);
  document.getElementById("open").replaceChildren(
    open.length ? element("ul", { className: "cards" }, ...open.map(openCard)) : element("p", {}, "No votes are open."),
  );
  document.getElementById("closed").replaceChildren(
    closed.length ? element("ul", { className: "cards" }, ...closed.map(closedCard)) : element("p", {}, "No votes have been closed yet."),
  );
}

function openDialog(motion) {
  const dialog = document.getElementById("dialog");
  const typed = element("input", { id: "typed", autocomplete: "off", "aria-describedby": "typed-error" });
  const error = element("p", { id: "typed-error", className: "error" });
  const cancel = element("button", { type: "button" }, "Keep voting open");
  const notVoted = MEMBERS - store.voted(motion);
  const form = element(
    "form", { noValidate: true },
    element("h2", { id: "dialog-title" }, `Close the vote on “${motion.title}”?`),
    store.hasQuorum(motion)
      ? ""
      : element("p", { className: "error" }, `Only ${store.voted(motion)} members have voted and ${NEEDED} are needed. If you close now, the motion fails.`),
    element(
      "ul", {},
      element("li", {}, `${notVoted} members who have not voted will no longer be able to.`),
      element("li", {}, "The result goes to all members right away."),
      element("li", {}, "You cannot reopen the vote."),
    ),
    element("label", { htmlFor: "typed" }, `Type ${motion.title} to confirm`),
    typed, error,
    element("div", { className: "actions" }, cancel, element("button", { type: "submit", className: "danger" }, "Close vote and send result")),
  );
  cancel.addEventListener("click", () => dialog.close());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (typed.value.trim().toLowerCase() !== motion.title.toLowerCase()) {
      error.textContent = `The name does not match. Type ${motion.title}.`;
      typed.setAttribute("aria-invalid", "true");
      typed.focus();
      return;
    }
    store.close(motion.id);
    dialog.close();
    render();
    document.getElementById(`closed-${motion.id}`).focus();
    document.getElementById("status").textContent = `The vote on “${motion.title}” is closed and the result was sent to all members.`;
  });
  dialog.replaceChildren(form);
  dialog.showModal();
  typed.focus();
}

render();
