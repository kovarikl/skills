const STORAGE_KEY = "fieldbook-state";

function dayFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function initialState() {
  return {
    currentUser: { name: "Nora Lind", role: "editor" },
    items: ["Drone", "Laser level", "Generator", "Trail camera"],
    bookings: [
      { id: 1, item: "Drone", date: dayFromNow(1), person: "Nora Lind", note: "Charge both batteries.", status: "active" },
      { id: 2, item: "Generator", date: dayFromNow(2), person: "Sam Okoye", note: "", status: "canceled" },
      { id: 3, item: "Laser level", date: dayFromNow(3), person: "Nora Lind", note: "", status: "active" },
      { id: 4, item: "Trail camera", date: dayFromNow(4), person: "Ivy Chen", note: "", status: "canceled" },
      { id: 5, item: "Generator", date: dayFromNow(6), person: "Ivy Chen", note: "Fuel can is in the van.", status: "active" },
    ],
    members: [
      { name: "Ivy Chen", role: "admin" },
      { name: "Nora Lind", role: "editor" },
      { name: "Sam Okoye", role: "viewer" },
    ],
    invitations: [],
  };
}

const store = {
  state: JSON.parse(localStorage.getItem(STORAGE_KEY)) || initialState(),

  save(change) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    const { apiBase } = window.FIELDBOOK_CONFIG;
    if (apiBase) {
      fetch(`${apiBase}/changes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(change),
      });
    }
  },

  booking(id) {
    return this.state.bookings.find((booking) => booking.id === id);
  },

  findBooking(item, date) {
    return this.state.bookings.find((booking) => booking.item === item && booking.date === date);
  },

  isTaken(item, date) {
    return Boolean(this.findBooking(item, date));
  },

  addBooking(item, date) {
    const id = Math.max(...this.state.bookings.map((booking) => booking.id)) + 1;
    this.state.bookings.push({
      id, item, date, person: this.state.currentUser.name, note: "", status: "active",
    });
    this.save({ type: "booking.created", id });
  },

  setBookingStatus(id, status) {
    this.booking(id).status = status;
    this.save({ type: `booking.${status}`, id });
  },

  setNote(id, note) {
    this.booking(id).note = note;
    this.save({ type: "booking.note", id });
  },

  addInvitation(email, role = "editor") {
    this.state.invitations.push({ email, role, status: "draft" });
    this.save({ type: "invitation.created", email });
  },
};
