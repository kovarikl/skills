function element(tag, properties = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(properties)) {
    if (name in node) node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

function button(text, onClick) {
  const node = element("button", { type: onClick ? "button" : "submit" }, text);
  if (onClick) node.addEventListener("click", onClick);
  return node;
}

function field(label, control, hint) {
  const id = `field-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  control.id = id;
  const nodes = [element("label", { htmlFor: id }, label)];
  if (hint) {
    control.setAttribute("aria-describedby", `${id}-hint`);
    nodes.push(element("small", { id: `${id}-hint` }, hint));
  }
  return element("div", { className: "field" }, ...nodes, control);
}

function text(properties = {}) {
  return element("input", { type: "text", ...properties });
}

function choice(options, value = "") {
  const select = element("select", { required: true }, element("option", { value: "" }, "Choose"));
  select.append(...options.map((option) => element("option", { value: option }, option)));
  select.value = value;
  return select;
}

function announce(message) {
  document.getElementById("status").textContent = message;
}

function showPage(title, ...content) {
  document.title = `${title} · Mendbench`;
  document.getElementById("main").replaceChildren(element("h1", {}, title), ...content);
}

function go(hash, message = "") {
  history.pushState(null, "", hash);
  route();
  document.getElementById("main").focus();
  announce(message);
}

function route() {
  const [, page = "today", value = ""] = location.hash.split("/");
  const pages = {
    today: showToday, items: showItems, "check-in": showCheckIn, item: showItem,
    safety: showSafetyChecks, log: showLog, ticket: showTicket,
  };
  for (const link of document.querySelectorAll("nav a")) {
    if (link.getAttribute("href") === `#/${page}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  (pages[page] || showToday)(decodeURIComponent(value));
}

function startApp() {
  const person = document.getElementById("person");
  person.append(...PEOPLE.map(({ name, job }) => element("option", { value: name }, `${name}, ${job}`)));
  person.value = store.state.person;
  person.addEventListener("change", () => {
    store.state.person = person.value;
    store.save();
    route();
    announce(`Working as ${person.value}`);
  });
  const changed = () => {
    announce("");
    route();
  };
  window.addEventListener("hashchange", changed);
  window.addEventListener("popstate", changed);
  route();
}
