// Counts the checks of a test file and prints the ones that fail.
export const checks = () => {
  const count = { done: 0, failed: 0 };
  const ok = (name, yes, more = "") => {
    count.done++;
    if (yes) return;
    count.failed++;
    process.exitCode = 1;
    console.log(`FAILED ${name} ${more}`);
  };
  return { ok, count };
};
