// What the examples and planted mistakes of every department are built from. All names are made up.
const base = { track: "small", market: "plumbing", country: "US" };
export const task = { ...base, today: "2027-01-05" };
export const exampleTask = (input, more = {}) => ({ ...base, today: "2027-02-02", input, ...more });
export const answer = (gives, { tools = [], facts = [], unsure = [] } = {}) => ({
  tools,
  facts,
  gives,
  unsure,
});
export const source = (host, says) => ({ says, source: `https://${host}/page` });
// edit plants the mistake in good work. Rule id must catch it, and only the rules in also may catch it too.
export const mistake = (id, agent, edit, also = []) => ({ id, agent, edit, also });
