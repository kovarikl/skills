// Stands in for the language model. Returns the same text every time.
const SUMMARIES = {
  1: {
    decisions: ["Ines approved Harbour Hall for 2,400 euros."],
    actions: ["Ines: book Harbour Hall.", "Marek: solve parking."],
  },
  2: {
    decisions: ["The cleaning day is on 10 May."],
    actions: ["Yusuf: bring gloves and bags."],
  },
};

function summarize(meeting) {
  return new Promise((resolve) => setTimeout(() => resolve(SUMMARIES[meeting.id]), 600));
}
