import { mistake as e, task as base, source as src } from "../../samples.mjs";
import { config, footer } from "../../company.mjs";
const foot = `\n\n${footer}`;
export const good = {
  "email-writer": [
    { ...base, input: { proofUrl: "https://testplumbing.example/contact" } },
    {
      tools: [],
      facts: [src("survey.example.com", "52% of home service calls are answered by a person")],
      gives: {
        emails: [
          {
            day: 1,
            subject: "Evening calls at Test Plumbing",
            body:
              "Hi Sam, only 52% of home service calls reach a person. Who picks up yours after hours?" + foot,
          },
          {
            day: 5,
            subject: "A short video for plumbers",
            body:
              "Hi Sam, this short video shows a missed call turned into a booking. Would that suit your team?" +
              foot,
          },
          {
            day: 12,
            subject: "Last note from me",
            body: "Hi Sam, should I close your file or check back in spring?" + foot,
          },
        ],
      },
    },
  ],
  "linkedin-writer": [
    { ...base },
    {
      tools: [],
      facts: [],
      gives: {
        invitation:
          "Hi Sam, I talk with a lot of plumbing owners about evening calls. How does your team handle them?",
        message: "Thanks for connecting, Sam. I made a short video about missed calls. Want the link?",
      },
    },
  ],
  "call-coach": [
    { ...base, input: { stateRulesChecked: true } },
    {
      tools: [],
      facts: [],
      gives: {
        reason: "I'm calling about missed evening calls.",
        questions: ["a?", "b?", "c?", "d?"],
        objections: { price: "Let me show you first." },
        caller: "person",
        result: "not called yet",
      },
    },
  ],
  "follow-up-keeper": [
    {
      ...base,
      input: {
        open: ["Test Plumbing"],
        saidNo: ["Quiet HVAC"],
        coldEmailsSent: { "Test Plumbing": 1 },
        coldEmailsBooked: { "2027-01-06": 2 },
      },
    },
    {
      tools: ["pipeline-list"],
      facts: [],
      gives: {
        steps: [
          { company: "Test Plumbing", step: "cold email", date: "2027-01-06" },
          { company: "Quiet HVAC", step: "none" },
        ],
      },
    },
  ],
};
export const bad = [
  e("A1", "call-coach", (g) => {
    delete g.objections;
  }),
  e("A2", "email-writer", (g, t, a) => {
    a.tools = ["gmail-send"];
  }),
  e("A4", "email-writer", (g) => {
    g.emails[1].body = g.emails[1].body.replace("shows", "won 340 jobs and shows");
  }),
  e("A4", "email-writer", (g, t, a) => {
    a.facts = [];
  }),
  e("A5", "linkedin-writer", (g) => {
    g.message = "We can visit your office.";
  }),
  e("A8", "email-writer", (g, t, a) => {
    a.unsure = [""];
  }),
  e("E1", "email-writer", (g) => {
    g.emails.pop();
  }),
  e("E2", "email-writer", (g) => {
    g.emails[2].body = g.emails[2].body.replace("Reply 'no' and I won't email again.", "");
  }),
  e("E2", "email-writer", (g) => {
    g.emails[0].body = g.emails[0].body.replace(config.address, "");
  }),
  e("E3", "email-writer", (g) => {
    g.emails[0].body = "word ".repeat(130) + g.emails[0].body;
  }),
  e("E3", "email-writer", (g) => {
    g.emails[0].subject = "";
  }),
  e("E4", "email-writer", (g) => {
    g.emails[0].subject = "Re: our talk";
  }),
  e("E5", "email-writer", (g) => {
    g.emails[0].body = "I saw your job posting. " + g.emails[0].body;
  }),
  e("E5", "linkedin-writer", (g) => {
    g.message = "I saw you are hiring a dispatcher.";
  }),
  e("E6", "email-writer", (g) => {
    g.emails[0].body = "I called your line and got voicemail. " + g.emails[0].body;
  }),
  e("E7", "email-writer", (g, t) => {
    t.input.proofUrl = null;
  }),
  e("K1", "linkedin-writer", (g) => {
    g.invitation = "Hi Sam, we automate phones. Want a look?";
  }),
  e("K1", "linkedin-writer", (g) => {
    g.invitation += "x".repeat(200);
  }),
  e("P1", "call-coach", (g) => {
    g.caller = "AI voice";
  }),
  e("P2", "call-coach", (g) => {
    g.questions.push("e?");
  }),
  e("P2", "call-coach", (g) => {
    g.reason = "Did I catch you at a bad time?";
  }),
  e("P3", "call-coach", (g) => {
    g.result = "maybe";
  }),
  e("P4", "call-coach", (g, t) => {
    t.input.stateRulesChecked = false;
  }),
  e("U1", "follow-up-keeper", (g) => {
    g.steps[1] = { company: "quiet hvac", step: "call", date: "2027-01-07" };
  }),
  e("U2", "follow-up-keeper", (g) => {
    g.steps.shift();
  }),
  e("U2", "follow-up-keeper", (g) => {
    g.steps[0].date = "2027-01-09";
  }),
  e("U2", "follow-up-keeper", (g) => {
    g.steps[0].date = "2027-01-04";
  }),
  e("U3", "follow-up-keeper", (g, t) => {
    t.input.coldEmailsBooked["2027-01-06"] = 3;
  }),
  e("U3", "follow-up-keeper", (g, t) => {
    t.input.coldEmailsSent["Test Plumbing"] = 3;
  }),
  e("U4", "follow-up-keeper", (g) => {
    g.steps[0].step = "Send the next cold email";
  }),
];
