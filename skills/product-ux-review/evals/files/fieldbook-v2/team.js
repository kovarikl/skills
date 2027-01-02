function showTeam() {
  const { members, invitations } = store.state;
  const email = element("input", { id: "email", type: "email", required: true });
  const role = element(
    "select", { id: "role" },
    element("option", { value: "viewer" }, "Viewer"),
    element("option", { value: "editor" }, "Editor"),
  );
  const form = element(
    "form", {},
    element("label", { htmlFor: "email" }, "Email"), email,
    element("label", { htmlFor: "role" }, "Role"), role,
    element("button", { type: "submit" }, "Send invitation"),
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    store.addInvitation(email.value);
    showTeam();
    announce(`Invitation for ${email.value} saved as a draft. Nothing has been sent yet.`);
  });

  showPage(
    element("h1", {}, "Team"),
    element("ul", {}, ...members.map((member) => element("li", {}, `${member.name} · ${member.role}`))),
    element("h2", {}, "Invite someone"),
    form,
    element("h2", {}, "Draft invitations"),
    invitations.length
      ? element("ul", {}, ...invitations.map((invitation) => element("li", {}, invitation.email)))
      : element("p", {}, "No draft invitations."),
  );
}
