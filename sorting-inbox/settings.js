// Your company and your teams. Change these first.
const COMPANY = "Pinecrate Logistics";
const BUSINESS = "a delivery company";
const NUMBER = /\bPC[\s-]?(\d{4})\b/i;
const NUMBER_START = "PC-";

// means: tells the AI what belongs here. reply: the extra rule for this team's replies.
const TEAMS = {
  late: {
    name: "Delivery team",
    job: "Late deliveries",
    means: "a delivery has not come by the time it was due, or the customer asks when it will come",
    reply: "Give the expected day if our record has one.",
  },
  damaged: {
    name: "Claims team",
    job: "Damaged goods",
    means: "goods arrived broken, wet, bent or leaking",
    reply: "Ask for photos of the goods and the packaging, and say the claims team will look at them.",
  },
  missing: {
    name: "Tracing team",
    job: "Not received",
    means: "our records say delivered, or part of a delivery came, but the customer does not have the goods",
    reply:
      "Say the tracing team will check with the driver, and ask them to look around the building once more.",
  },
  other: {
    name: "Front desk",
    job: "Everything else",
    means: "anything else, such as invoices, quotes, opening hours, thanks",
    reply: "If you do not have the answer, say the front desk will reply with it.",
  },
  person: { name: "A person first", job: "Unsure, upset or legal. No draft" },
};

if (typeof module !== "undefined") module.exports = { COMPANY, BUSINESS, NUMBER, NUMBER_START, TEAMS };
