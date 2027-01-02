function element(tag, properties = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(properties)) {
    if (name in node) node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

function announce(message) {
  document.getElementById("status").textContent = message;
}

function showPage(title, ...content) {
  document.title = `${title} · Minutes`;
  document.getElementById("main").replaceChildren(element("h1", {}, title), ...content);
}

function statusText(meeting) {
  return meeting.status === "reviewed" ? "✓ Reviewed" : "Draft";
}

function showMeetings() {
  showPage("Meetings", element("ul", { className: "cards" }, ...store.state.meetings.map((meeting) => element(
    "li", {},
    element("h2", {}, element("a", { href: `#/meeting/${meeting.id}` }, meeting.title)),
    element("p", {}, `${meeting.date} · ${statusText(meeting)}`),
  ))));
}

function showMeeting(id) {
  const meeting = store.meeting(id);
  if (!meeting) {
    showMeetings();
    return;
  }
  const notes = element("textarea", { id: "notes", rows: 7, value: meeting.notes });
  const form = element(
    "form", {},
    element("label", { htmlFor: "notes" }, "Notes"), notes,
    element("button", { type: "submit" }, "Save notes"),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    store.setNotes(meeting.id, notes.value);
    announce("Notes saved");
  });
  showPage(
    meeting.title,
    element("p", {}, `${meeting.date} · ${statusText(meeting)}`),
    element("p", {}, `Attendees: ${meeting.attendees.join(", ")}`),
    form,
    ...summarySection(meeting, () => store.setNotes(meeting.id, notes.value)),
  );
}

function summarySection(meeting, saveNotes) {
  const { summariesOn } = store.state;
  const parts = [element("h2", {}, "Summary")];
  if (meeting.summary) {
    parts.push(
      element("h3", {}, "Decisions"),
      element("ul", {}, ...meeting.summary.decisions.map((line) => element("li", {}, line))),
      element("h3", {}, "Actions"),
      element("ul", {}, ...meeting.summary.actions.map((line) => element("li", {}, line))),
    );
    const copy = element("button", { type: "button" }, "Copy for members");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(memberText(meeting));
        announce("Copied. Paste it into your message to members.");
      } catch {
        announce("Copying is blocked in this browser. Select the summary and copy it yourself.");
      }
    });
    parts.push(copy);
  }
  if (!summariesOn) {
    parts.push(element("p", {}, "Summaries are switched off. ", element("a", { href: "#/settings" }, "Settings")));
    return parts;
  }
  const run = element("button", { type: "button" }, meeting.summary ? "Refresh summary" : "Summarize");
  run.addEventListener("click", async () => {
    if (store.state.credits < meeting.attendees.length) {
      announce("There are not enough credits for a summary. Your notes are safe and can still be edited.");
      return;
    }
    saveNotes();
    run.disabled = true;
    announce("Summarizing…");
    store.setSummary(meeting.id, await summarize(meeting));
    if (location.hash === `#/meeting/${meeting.id}`) showMeeting(meeting.id);
    document.getElementById("main").focus();
    announce("Meeting reviewed");
  });
  parts.push(element("p", {}, run));
  return parts;
}

function memberText(meeting) {
  return [
    `${meeting.title}, ${meeting.date}`, "Reviewed minutes", "",
    "Decisions", ...meeting.summary.decisions.map((line) => `- ${line}`), "",
    "Actions", ...meeting.summary.actions.map((line) => `- ${line}`),
  ].join("\n");
}

function showSettings() {
  const { credits, creditLog, summariesOn } = store.state;
  const toggle = element("input", { type: "checkbox", id: "summaries", checked: summariesOn });
  toggle.addEventListener("change", () => {
    store.setSummariesOn(toggle.checked);
    announce(toggle.checked ? "Summaries are on" : "Summaries are off");
  });
  showPage(
    "Settings",
    element("div", { className: "check" }, toggle, element("label", { htmlFor: "summaries" }, "Offer summaries")),
    element("h2", {}, "Credits"),
    element("p", {}, `${credits} credits left this year`),
    element("ul", {}, ...creditLog.map((entry) => element("li", {}, `${entry.text}: ${entry.used} credits`))),
  );
}

function route() {
  announce("");
  const [, page = "meetings", id = ""] = location.hash.split("/");
  for (const link of document.querySelectorAll("nav a")) {
    if (link.getAttribute("href") === `#/${page}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (page === "meeting") showMeeting(id);
  else if (page === "settings") showSettings();
  else showMeetings();
}

function startApp() {
  window.addEventListener("hashchange", route);
  route();
}
