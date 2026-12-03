const commitRange = process.argv[2];
const commitMessage = process.argv[3];

if (!commitRange) throw new Error(`provide commit range for 'git add <RANGE>'`);
if (!commitMessage) throw new Error(`provide commit message for 'git commit -m <MESSAGE>'`);

await Bun.$`bun fmt build core editor package package/package.json package.json`;
await Bun.$`bun check build core editor package`;
await Bun.$`bun run build`;

await Bun.$`bun run build-package`;
await Bun.$`cd package && bun publish --tag latest`;

await Bun.$`git add ${commitRange}`;
await Bun.$`git commit -m "${commitMessage}"`;
await Bun.$`git push`;
