const STORAGE_KEY = "minutes-state";

function initialState() {
  return {
    credits: 31,
    summariesOn: true,
    creditLog: [{ text: "Spring cleaning day", used: 9 }],
    meetings: [
      {
        id: 1, title: "Summer party venue", date: "12 May", status: "draft", summary: null,
        attendees: ["Ines", "Marek", "Yusuf", "Lotte", "Dana", "Piet", "Aiko"],
        notes: "Looked at two venues. Harbour Hall 2,400 euros, Scout Hut 600 euros.\nInes likes Harbour Hall, will ask the treasurer if we can afford it.\nMarek worried about parking.\nCome back to this on 26 May.",
      },
      {
        id: 2, title: "Spring cleaning day", date: "21 April", status: "reviewed",
        attendees: ["Ines", "Marek", "Yusuf", "Lotte", "Dana", "Piet", "Aiko", "Rosa", "Tom"],
        notes: "Cleaning day moved from 3 May to 10 May because of the rain forecast.\nYusuf brings gloves and bags.",
        summary: {
          decisions: ["The cleaning day is on 3 May."],
          actions: ["Yusuf: bring gloves and bags."],
        },
      },
    ],
  };
}

const store = {
  state: JSON.parse(localStorage.getItem(STORAGE_KEY)) || initialState(),

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  },

  meeting(id) {
    return this.state.meetings.find((meeting) => meeting.id === Number(id));
  },

  setNotes(id, notes) {
    this.meeting(id).notes = notes;
    this.save();
  },

  setSummary(id, summary) {
    const meeting = this.meeting(id);
    meeting.summary = summary;
    meeting.status = "reviewed";
    this.state.credits -= meeting.attendees.length;
    this.state.creditLog.push({ text: meeting.title, used: meeting.attendees.length });
    this.save();
  },

  setSummariesOn(on) {
    this.state.summariesOn = on;
    this.save();
  },
};
