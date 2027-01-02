import fs from "fs";
import { version as virginEngineVersion } from "../package.json";
import { buildCore } from "./buildCore";
import { buildEditor } from "./buildEditor";

await Bun.$`bun lint core editor package scripts`;
await Bun.$`bun fmt **/*.md .github/CHANGELOG.md core editor package package/package.json scripts package.json`;
await buildCore();
await updateVEVersionHtml();

if (process.argv[2] === `dev`) {
  await dev();
} else if (process.argv[2] === `build`) {
  await buildEditor();
} else if (process.argv[2] === `deploy`) {
  await deploy(process.argv[3], process.argv[4]);
}

async function updateVEVersionHtml(): Promise<void> {
  const htmlFile = Bun.file(`./editor/app/index.html`);
  let htmlText = await htmlFile.text();

  htmlText = htmlText.replace(
    /<title>.*?<\/title>/i,
    `<title>VirginEngine v${virginEngineVersion}</title>`,
  );

  await Bun.write(`./editor/app/indexUpdated.html`, htmlText);
}

async function dev(): Promise<void> {
  const html = await import("../editor/app/indexUpdated.html");

  const coreListener = fs.watch(`core`, { recursive: true }, async () => {
    await Bun.$`bun fmt core`;
    await buildCore();
  });

  const scriptsListener = fs.watch(`scripts`, { recursive: true }, async () => {
    await Bun.$`bun fmt scripts`;
    await server.stop(true);
    scriptsListener.close();
    coreListener.close();
    await dev();
  });

  const server = Bun.serve({
    routes: {
      "/": html.default,
    },
    development: { hmr: true },
  });
}

async function deploy(commitRange: string | undefined, commitMessage: string | undefined): Promise<void> {
  if (!commitRange) throw new Error(`provide commit range for 'git add <RANGE>'`);
  if (!commitMessage) throw new Error(`provide commit message for 'git commit -m <MESSAGE>'`);

  await Bun.$`bun fmt core editor package package/package.json scripts package.json`;
  await Bun.$`bun lint core editor package scripts`;
  await Bun.$`bun run build`;

  if (process.argv.includes(`--publish`)) {
    await Bun.$`bun run build-package`;
    Bun.spawnSync({
      cmd: [`bun`, `publish`, `--tag`, `latest`],
      cwd: `package`,
    });
  }

  await Bun.$`git add ${commitRange}`;
  await Bun.$`git commit -m "${commitMessage}"`;
  await Bun.$`git push`;
}
