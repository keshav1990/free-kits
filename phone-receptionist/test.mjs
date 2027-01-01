import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { problems, script, trades } from "./build.mjs";

const business = () => JSON.parse(fs.readFileSync(new URL("business.json", import.meta.url), "utf8"));

test("every trade gives a complete script with safety first", () => {
  for (const trade of trades()) {
    const text = script({ ...business(), trade, emergencyNumber: "112" });
    assert.doesNotMatch(text, /\{|undefined/, trade);
    assert.match(text, /call 112/, trade);
    assert(text.indexOf("# Safety first") < text.indexOf("# The call"));
  }
});

test("empty prices, transfers and recording change the words", () => {
  const without = script(business());
  assert.match(without, /Say a person will go over the price/);
  assert.match(without, /You can't transfer calls/);
  assert.match(without, /This call is recorded/);
  const given = script({
    ...business(),
    prices: "a visit is 95 dollars",
    transferTo: "the office",
    recorded: false,
  });
  assert.match(given, /Prices: a visit is 95 dollars/);
  assert.match(given, /transfer the call to the office/);
  assert.doesNotMatch(given, /recorded/);
});

test("missing facts are named", () => {
  assert.deepEqual(problems(business()), []);
  assert.deepEqual(problems({ ...business(), hours: "", services: [] }), [
    "hours is empty",
    "services is empty",
  ]);
  assert.match(problems({ ...business(), trade: "zoo" })[0], /trade must be one of/);
});
