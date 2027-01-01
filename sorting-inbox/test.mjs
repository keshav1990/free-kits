import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { EMAILS, ORDERS } = require("./data.js");
const { findOrder, sortPrompt, route, draftPrompt, checkReply } = require("./core.js");
const calm = { type: "late", problems: 1, sure: true, upset: false, trick: false };

test("order numbers are found however they are typed", () => {
  assert.equal(findOrder("pc1047 came"), "PC-1047");
  assert.equal(findOrder("none here"), "");
});

test("legal threats and tricks go to a person even if the AI misses them", () => {
  for (const id of [43, 46, 50]) assert.equal(route(calm, EMAILS[id - 1]).team, "person");
});

test("the rules leave ordinary emails alone", () => {
  for (const e of EMAILS.filter((e) => e.want != "person"))
    assert.equal(route({ ...calm, type: e.want }, e).team, e.want);
});

test("unsure, upset, two problems or a strange answer go to a person", () => {
  const answers = [
    { ...calm, sure: false },
    { ...calm, upset: true },
    { ...calm, problems: 2 },
    { ...calm, type: "x" },
    undefined,
  ];
  for (const a of answers) assert.equal(route(a, EMAILS[0]).team, "person");
});

test("the questions name every type and never give the answer away", () => {
  const text = sortPrompt(EMAILS[40], "Sample");
  for (const type of ["late", "damaged", "missing", "other"]) assert.match(text, new RegExp(`- "${type}": `));
  assert.doesNotMatch(text, /Two problems in one email|undefined/);
  assert.match(draftPrompt(EMAILS[13], "damaged", "PC-1047", ORDERS["PC-1047"], "Sample"), /Ask for photos/);
});

test("replies with money, promises or invented days are held", () => {
  const order = ORDERS["PC-1041"];
  const held = [
    "We will give you $50 off.",
    "We'll refund you.",
    "I guarantee it.",
    "It will arrive on Friday.",
    "",
  ];
  const fine = [
    "PC-1041 is held at the Milton depot and is expected Thursday.",
    "The claims team will look at your photos.",
  ];
  for (const text of held) assert(checkReply(text, order).length, text);
  for (const text of fine) assert.deepEqual(checkReply(text, order), [], text);
});
