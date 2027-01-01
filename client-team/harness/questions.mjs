// The start questions. They are asked once. must = the team can't work without it. read = turns the words into settings, or says what is wrong with them.
const lines = (s) =>
    s
      .split(/\n|;/)
      .map((x) => x.replace(/^[-*\s]+/, "").trim())
      .filter(Boolean),
  commas = (s) =>
    s
      .split(/[,\n;]/)
      .map((x) => x.trim())
      .filter(Boolean);
const bad = (m) => {
  throw new Error(m);
};
const MONEY = {
  US: "USD",
  CA: "CAD",
  GB: "GBP",
  IE: "EUR",
  DE: "EUR",
  FR: "EUR",
  ES: "EUR",
  IT: "EUR",
  NL: "EUR",
  BE: "EUR",
  AT: "EUR",
  PT: "EUR",
  FI: "EUR",
  AU: "AUD",
  NZ: "NZD",
  IN: "INR",
  SG: "SGD",
  AE: "AED",
  ZA: "ZAR",
  CH: "CHF",
  SE: "SEK",
  NO: "NOK",
  DK: "DKK",
  PL: "PLN",
  MX: "MXN",
  BR: "BRL",
};
const SAME = {
  UK: "GB",
  "UNITED KINGDOM": "GB",
  ENGLAND: "GB",
  SCOTLAND: "GB",
  WALES: "GB",
  USA: "US",
  "UNITED STATES": "US",
  AMERICA: "US",
  CANADA: "CA",
  IRELAND: "IE",
  AUSTRALIA: "AU",
  INDIA: "IN",
  "NEW ZEALAND": "NZ",
  GERMANY: "DE",
  FRANCE: "FR",
  SPAIN: "ES",
  ITALY: "IT",
  NETHERLANDS: "NL",
};
const buyers = (m) => [
  `owner (${m})`,
  `office manager (${m})`,
  `person who answers the phone (${m})`,
  `owner who gets sales emails daily (${m})`,
];
const money = (s) => {
  const n = Number(String(s).replace(/[^\d.]/g, ""));
  return /\d/.test(s) && n >= 0 ? n : bad(`"${s}" is not a price`);
};

export const questions = [
  {
    id: "company",
    must: true,
    ask: "What is your company called?",
    why: "Every email must say who it is from.",
    read: (a) => ({ company: a }),
  },
  {
    id: "service",
    must: true,
    ask: "In one sentence, what do you do for a customer?",
    eg: "we answer calls when nobody can, take notes and text the owner",
    why: "The writers may offer only this.",
    read: (a) =>
      a.split(/\s+/).length < 4
        ? bad("Say a little more, in one full sentence")
        : { service: a.replace(/\.$/, "") },
  },
  {
    id: "address",
    must: true,
    ask: "What postal address may buyers see?",
    why: "US and Canadian rules want it in every sales email.",
    read: (a) => ({ address: a.replace(/\s*\n\s*/g, ", ") }),
  },
  {
    id: "email",
    must: true,
    ask: "Which email address do you write to customers from?",
    why: "It goes in every email.",
    read: (a) =>
      /^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i.test(a)
        ? { email: a }
        : bad("That is not one plain email address"),
  },
  {
    id: "website",
    ask: "What is your website?",
    why: "Buyers look you up, and the website check needs it.",
    read: (a) => {
      let u;
      try {
        u = new URL(/^https?:/i.test(a) ? a : `https://${a}`);
      } catch {
        bad("That is not a web address");
      }
      return u.hostname.includes(".")
        ? { website: u.href.replace(/\/$/, "") }
        : bad("That is not a web address");
    },
  },
  {
    id: "sender",
    must: true,
    ask: "Whose first name signs the emails?",
    why: "Emails come from a real person.",
    read: (a) => ({ sender: a }),
  },
  {
    id: "approver",
    must: true,
    ask: "Who decides on prices, offers and sending?",
    why: "Only this person's yes counts.",
    read: (a) => ({ approver: a }),
  },
  {
    id: "countries",
    must: true,
    ask: "In which countries do you look for customers?",
    eg: "US, CA",
    why: "Nobody is contacted anywhere else, and prices use that money.",
    read: (a) => {
      const c = {};
      for (const x of commas(a.replace(/ and /gi, ","))) {
        const [w, m] = x
            .toUpperCase()
            .split(":")
            .map((y) => y.trim()),
          k = SAME[w] ?? w;
        if (!/^[A-Z]{2}$/.test(k)) bad(`Use two-letter codes such as US, CA or GB, not "${x}"`);
        c[k] = m || MONEY[k] || bad(`Which currency for ${k}? Write it as ${k}:EUR`);
      }
      return { currency: c };
    },
  },
  {
    id: "customers",
    must: true,
    ask: "Which kinds of business are your best customers? One to five.",
    eg: "plumbing, dental clinic",
    why: "Pretend buyers from these trades judge the work.",
    read: (a) => {
      const l = [...new Set(commas(a.replace(/ and /gi, ",")).map((x) => x.toLowerCase()))].filter(
        (x) => !["big", "small business"].includes(x),
      );
      return l.length > 5 ? bad("Five at most. Start with the best ones") : { markets: l };
    },
  },
  {
    id: "signs",
    must: true,
    ask: "What do you notice about a company that needs you?",
    eg: "hiring a receptionist; reviews about unanswered calls",
    why: "The team looks for these signs first, and skips companies without one.",
    read: (a) => ({ signs: lines(a) }),
  },
  {
    id: "facts",
    must: true,
    ask: "Which true things may we say about your company, and where can someone see each one? One per line.",
    eg: "We have worked with 12 clinics (list on our website)",
    why: "A claim that is not here is refused. This decides how accurate the texts are.",
    read: (a) => ({ facts: lines(a) }),
  },
  {
    id: "prices",
    ask: "What are your packages? One per line: name | setup price | monthly price | what is included | what is not.",
    eg: "Call cover | 900 | 250 | answers calls and takes notes | booking",
    why: "Without this the team writes no offers.",
    read: (a) => ({
      list: Object.fromEntries(
        a
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => {
            const p = l.split("|").map((x) => x.trim());
            if (p.length !== 5 || p.some((x) => !x)) bad(`Five parts with | between them, please: "${l}"`);
            const setup = money(p[1]);
            if (!setup) bad(`"${p[0]}" needs a setup price above 0`);
            return [p[0], { setup, monthly: money(p[2]), includes: p[3], leavesOut: p[4] }];
          }),
      ),
    }),
  },
  {
    id: "pricesFinal",
    ask: "Are these prices final? yes or no",
    why: "Offers wait until you say yes.",
    read: (a) =>
      /^(yes|y)\b/i.test(a)
        ? { approved: true }
        : /^(no|n|not)\b/i.test(a)
          ? { approved: false }
          : bad("Answer yes or no"),
  },
  {
    id: "neverSay",
    ask: "Which words or promises must never appear?",
    eg: "cheapest; we don't run ads",
    why: "Code blocks them.",
    read: (a) => ({ neverSay: lines(a) }),
  },
  {
    id: "neverContact",
    ask: "Who must we never contact? Company names, emails or web domains.",
    eg: "current clients, people who said no",
    why: "The last check stops any email to them.",
    read: (a) => ({ no: commas(a) }),
  },
  {
    id: "booking",
    ask: "Do you have a link where people book a call?",
    why: "Emails may offer it.",
    read: (a) =>
      /^https:\/\/\S+$/.test(a) ? { bookingLink: a } : bad("Paste the full link, starting with https://"),
  },
  {
    id: "timezone",
    must: true,
    ask: "Which time zone are you in?",
    eg: "America/Toronto",
    why: "Emails leave only in office hours.",
    read: (a) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: a });
        return { timezone: a };
      } catch {
        return bad("Write it like America/Toronto or Europe/London");
      }
    },
  },
  {
    id: "problem",
    must: true,
    ask: "What costs you the most time or money in getting customers now? A number helps.",
    eg: "I lose two evenings a week writing emails, and 1 in 30 answers",
    why: "It picks the first job, and shows later if this helped.",
    read: () => ({}),
  },
  {
    id: "goal",
    must: true,
    ask: "What would make you say in 30 days that this worked?",
    eg: "4 calls with clinics",
    why: "The weekly review counts against it.",
    read: () => ({}),
  },
  {
    id: "tools",
    ask: "Which tools do you already use for customers, email and calendar?",
    eg: "Gmail, HubSpot, Calendly",
    why: "So the team fits in, instead of adding more.",
    read: (a) => ({ tools: commas(a) }),
  },
];
// Puts the answers into the settings. Whatever was not asked keeps its value.
export const settingsFrom = (answers, was, sample) => {
  const v = Object.assign({}, ...questions.map((q) => (answers[q.id] ? q.read(answers[q.id]) : {})));
  const base = was.sample
    ? {
        ...sample,
        facts: [],
        signs: [],
        neverSay: [],
        privateFolders: [],
        tools: [],
        bookingLink: "",
        website: "",
        linkedin: { ...sample.linkedin, nearYou: [], workInAds: [] },
        prices: { approved: false, list: {} },
        mailbox: { signed: false },
        sending: {
          ...sample.sending,
          enabled: false,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        },
        buyers: { "small business": sample.buyers["small business"], big: sample.buyers.big },
      }
    : structuredClone(was);
  const { email, markets, list, approved, timezone, no, ...plain } = v,
    out = { ...base, ...plain, sample: false };
  if (email) out.sending = { ...out.sending, from: email };
  if (timezone) out.sending = { ...out.sending, timezone };
  out.contact = [out.sending.from, out.website].filter(Boolean).join(", ");
  if (markets)
    out.buyers = {
      ...Object.fromEntries(markets.map((m) => [m, was.buyers[m] ?? sample.buyers[m] ?? buyers(m)])),
      "small business": out.buyers["small business"],
      big: out.buyers.big,
    };
  out.prices = {
    approved: (approved ?? out.prices.approved) && Object.keys(list ?? out.prices.list).length > 0,
    list: list ?? out.prices.list,
  };
  return { settings: out, no: no ?? [] };
};
