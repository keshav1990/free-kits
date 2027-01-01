import fs from "node:fs";
import { pathToFileURL } from "node:url";

const file = (name) => fs.readFileSync(new URL(name, import.meta.url), "utf8");
const list = (items, word = "or") =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${word} ${items.at(-1)}`;

const REQUIRED = ["company", "trade", "greeting", "hours", "area", "services", "followUp", "emergencyNumber"];

export const trades = () =>
  fs.readdirSync(new URL("trades", import.meta.url)).map((f) => f.replace(".json", ""));

export function problems(business) {
  const found = REQUIRED.filter((key) => !business[key]?.length).map((key) => `${key} is empty`);
  if (!trades().includes(business.trade)) found.push(`trade must be one of: ${trades().join(", ")}`);
  if (typeof business.recorded != "boolean") found.push("recorded must be true or false");
  return found;
}

export function script(business) {
  const trade = JSON.parse(file(`trades/${business.trade}.json`));
  const parts = {
    ...business,
    role: trade.role,
    danger: list(trade.danger),
    dangerLine: trade.dangerLine.replace("{emergencyNumber}", business.emergencyNumber),
    urgent: list(trade.urgent),
    ask: list(trade.ask, "and"),
    never: list(trade.never),
    services: list(business.services, "and"),
    notOffered: business.notOffered.length ? list(business.notOffered) : "not listed, so offer to check",
    prices: business.prices || "none that you may give. Say a person will go over the price",
    recordedLine: business.recorded
      ? '\n   Then say: "This call is recorded so we get your message right."'
      : "",
    transfer: business.transferTo
      ? `Ask what it is about, then transfer the call to ${business.transferTo}. If nobody answers, take a message.`
      : "You can't transfer calls. Say so, ask what it is about and take a message. Never say that someone is about to pick up.",
  };
  return file("template.md").replace(/\{\{(\w+)\}\}/g, (_, key) => parts[key]);
}

if (import.meta.url == pathToFileURL(process.argv[1]).href) {
  const business = JSON.parse(file("business.json"));
  const found = problems(business);
  if (found.length) {
    console.log(`Fix business.json first:\n- ${found.join("\n- ")}`);
    process.exit(1);
  }
  fs.writeFileSync(new URL("receptionist.txt", import.meta.url), script(business));
  console.log(
    "receptionist.txt is ready. Paste it into your phone agent as its instructions, then do test-calls.md.",
  );
}
