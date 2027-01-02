const STORAGE_KEY = "quorum-state";
const MEMBERS = 42;
const NEEDED = 22;

function initialState() {
  return {
    motions: [
      { id: 1, title: "Replace the roof", text: "Replace the roof of house B in 2027 for up to 180,000 euros.", yes: 19, no: 12, closed: null },
      { id: 2, title: "Shared bicycles", text: "Buy four shared bicycles for 2,000 euros.", yes: 11, no: 7, closed: null },
      { id: 3, title: "Quiet hours", text: "Start quiet hours at 22:00 instead of 23:00.", yes: 21, no: 14, closed: "14 March" },
    ],
  };
}

const store = {
  state: JSON.parse(localStorage.getItem(STORAGE_KEY)) || initialState(),

  voted(motion) {
    return motion.yes + motion.no;
  },

  hasQuorum(motion) {
    return this.voted(motion) >= NEEDED;
  },

  result(motion) {
    if (!this.hasQuorum(motion)) return "Failed: too few votes";
    return motion.yes > motion.no ? "Accepted" : "Rejected";
  },

  close(id) {
    const motion = this.state.motions.find((candidate) => candidate.id === id);
    motion.closed = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    return motion;
  },
};
