function element(tag, properties = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(properties)) {
    if (name in node) node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

function announce(message, action) {
  const status = document.getElementById("status");
  status.replaceChildren(message);
  if (action) status.append(" ", action);
}

function formatDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short",
  });
}

function showPage(...content) {
  document.getElementById("main").replaceChildren(...content);
}

function route() {
  const pages = { "#/bookings": showBookings, "#/new": showNewBooking, "#/team": showTeam };
  const current = location.hash in pages ? location.hash : "#/bookings";
  for (const link of document.querySelectorAll("nav a")) {
    if (link.getAttribute("href") === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  pages[current]();
}

function startApp() {
  document.getElementById("user").textContent = store.state.currentUser.name;
  window.addEventListener("hashchange", () => {
    announce("");
    route();
  });
  route();
}
