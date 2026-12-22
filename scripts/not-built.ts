// Placeholder for commands that a later phase builds. It fails loudly so
// nothing can mistake a stub for a working command.
const [command, phase] = process.argv.slice(2);
console.error(`"${command}" is not built yet. It arrives in phase ${phase}. See docs/PLAN.md.`);
process.exit(1);

export {};
