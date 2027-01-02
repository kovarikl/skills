const STORAGE_KEY = "mendbench-state";

const PEOPLE = [
  { name: "Ola", job: "reception" },
  { name: "Tariq", job: "repairer" },
  { name: "Bea", job: "safety checker" },
];

const CATEGORIES = [
  "Small kitchen appliance", "Large kitchen appliance", "Audio", "Video", "Lighting", "Garden tool",
  "Power tool", "Hand tool", "Clothing", "Soft furnishing", "Toy, electric", "Toy, other", "Other",
];

const STAGES = ["Checked in", "In repair", "Repaired", "Handed back"];

function initialState() {
  return {
    person: "Ola",
    items: [
      {
        id: 1, name: "Food mixer", mains: true, stage: "In repair", repairer: "Tariq", safetyCheckedBy: null,
        owner: { name: "Petra Holm", phone: "555 0101", address: "4 Mill Lane" },
        problem: "Does not turn on", fault: "Motor burnt out", category: "Small kitchen appliance", weight: "3.2",
        notes: "New motor 38 euros. Rang Petra, no answer.",
      },
      {
        id: 2, name: "Desk lamp", mains: true, stage: "In repair", repairer: "Tariq", safetyCheckedBy: null,
        owner: { name: "Jon Adeyemi", phone: "555 0102", address: "17 Station Road" },
        problem: "Flickers", fault: "Loose switch", category: "Lighting", weight: "1.1", notes: "",
      },
      {
        id: 3, name: "Radio", mains: false, stage: "Repaired", repairer: "Tariq", safetyCheckedBy: null,
        owner: { name: "Mirela Popa", phone: "555 0103", address: "2 Orchard Close" },
        problem: "No sound", fault: "Speaker torn", category: "Audio", weight: "0.8",
        notes: "Speaker 25 euros, Mirela says leave it. Back on shelf B.",
      },
      {
        id: 4, name: "Winter coat", mains: false, stage: "Handed back", repairer: "Tariq", safetyCheckedBy: null,
        owner: { name: "Sven Lund", phone: "555 0104", address: "9 Harbour Street" },
        problem: "Zip stuck", fault: "Zip replaced", category: "Clothing", weight: "1.4",
        notes: "Zip 12 euros. Sven had not expected that, paid 5.",
      },
    ],
    log: [{ item: "Winter coat", category: "Clothing", weight: "1.4", repairer: "Tariq", outcome: "Repaired" }],
  };
}

const store = {
  state: JSON.parse(localStorage.getItem(STORAGE_KEY)) || initialState(),

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  },

  item(id) {
    return this.state.items.find((item) => item.id === Number(id));
  },

  inStage(stage) {
    return this.state.items.filter((item) => item.stage === stage);
  },

  checkIn(details) {
    const id = Math.max(...this.state.items.map((item) => item.id)) + 1;
    this.state.items.push({ id, stage: "Checked in", repairer: null, safetyCheckedBy: null, notes: "", ...details });
    this.save();
    return id;
  },

  update(id, changes) {
    Object.assign(this.item(id), changes);
    this.save();
  },

  waitingForSafetyCheck() {
    return this.inStage("In repair").filter((item) => item.mains && !item.safetyCheckedBy);
  },

  addToLog(entry) {
    this.state.log.push(entry);
    this.save();
  },
};
