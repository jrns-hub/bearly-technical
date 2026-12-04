// Venue Inquiry Rescue demo. All data here is SYNTHETIC (made-up venue + made-up inquiries).
// buildReply(inquiry, venue) -> { reply, checklist, followups, flags }
// Rule: never state a date, price, availability or policy the venue has not confirmed.

const SAMPLE_VENUE = {
  name: "Example Ridge Barn (synthetic)",
  contactName: "Sam",
  tourDays: "Thursday to Sunday",
  priceFrom: null,          // unknown on purpose: shows the safe wording
  policiesUrl: null,        // unknown on purpose
  bookedDates: ["2027-06-12"],
  capacity: 150,
};

const SAMPLE_INQUIRIES = [
  { id: "wedding", type: "wedding", name: "Jordan", date: "2027-06-12", guests: 140,
    budget: null, message: "Is June 12 open? What does a Saturday cost?" },
  { id: "small", type: "small event", name: "Priya", date: null, guests: 25,
    budget: null, message: "Looking for somewhere for a 40th birthday dinner sometime this spring." },
];

function buildReply(q, v) {
  q = q || {}; v = v || {};
  const has = x => typeof x === "string" ? x.trim() !== "" : x != null;
  const flags = [];
  const venue = has(v.name) ? v.name : "us";
  const lines = [`Hi ${has(q.name) ? q.name.trim() : "there"},`, "", `Thanks for reaching out to ${venue} about your ${has(q.type) ? q.type : "event"}.`];

  // Date / availability: only say "booked" when the calendar says so; never say "open" as a promise.
  const validDate = has(q.date) && !isNaN(Date.parse(q.date));
  if (!validDate) {
    flags.push("date unknown");
    lines.push("Do you have a date or a few date options in mind? Once I know, I can check the calendar for you.");
  } else if (!Array.isArray(v.bookedDates)) {
    flags.push("availability unknown");
    lines.push(`I'll check ${q.date} on our calendar and get back to you.`);
  } else if (v.bookedDates.includes(q.date)) {
    flags.push("date taken");
    lines.push(`${q.date} is already reserved. Would a nearby date work? I'm happy to send the closest open ones.`);
  } else {
    flags.push("availability to confirm");
    lines.push(`${q.date} isn't marked as booked on our calendar. I'll confirm it's still open when I send details.`);
  }

  // Capacity
  if (q.guests && v.capacity && q.guests > v.capacity) {
    flags.push("over capacity");
    lines.push(`Our space holds up to ${v.capacity} guests, so ${q.guests} would be over that. Could the count flex?`);
  }

  // Price
  if (!has(v.priceFrom)) {
    flags.push("price unknown");
    lines.push("I'll send exact pricing for your details rather than guess.");
  } else {
    lines.push(`Rentals start at $${v.priceFrom}; I'll send a full quote for your details.`);
  }

  // Policies
  if (!has(v.policiesUrl)) {
    flags.push("policies unknown");
    lines.push("I'll send booking details, including deposit and cancellation terms, with the pricing.");
  } else {
    lines.push(`Our booking terms are here: ${v.policiesUrl.trim()}`);
  }

  lines.push("", has(v.tourDays)
    ? `The easiest next step is a quick tour or call. We tour ${v.tourDays}; what day and time suit you?`
    : "The easiest next step is a quick tour or call. What days and times suit you?",
    "", "Thanks,", has(v.contactName) ? v.contactName : "[your name]");

  const checklist = [
    "Reply within one business day (template above).",
    q.date ? "Check the date on the calendar before replying." : "Ask for a date or date range.",
    "Confirm guest count and event type.",
    "Offer two tour or call times.",
    "Log the inquiry: name, date, guests, source, next step, due date.",
    "Do not quote a price or hold a date until both are confirmed.",
  ];
  const followups = [
    { day: 2, note: "No reply? Short nudge: still happy to help, here are two tour times." },
    { day: 7, note: "Last check-in, then mark the inquiry closed. No pressure language." },
  ];
  return { reply: lines.join("\n"), checklist, followups, flags };
}

if (typeof module !== "undefined") module.exports = { buildReply, SAMPLE_VENUE, SAMPLE_INQUIRIES };
