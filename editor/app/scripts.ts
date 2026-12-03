import fs from "fs";
import { version as virginEngineVersion } from "../../package.json";
import { buildCore } from "../../build/buildCore/buildCore";
import { buildEditor } from "../../build/buildEditor/buildEditor";

await Bun.$`bun check build core editor package`;
await Bun.$`bun fmt build core editor package package/package.json package.json`;
await buildCore();
await updateVEVersionHtml();

if (process.argv.includes(`--dev`)) {
  await dev();
} else if (process.argv.includes(`--build`)) {
  await buildEditor();
}

async function updateVEVersionHtml() {
  const htmlFile = Bun.file(`./editor/app/index.html`);
  let htmlText = await htmlFile.text();

  htmlText = htmlText.replace(
    /<title>.*?<\/title>/i,
    `<title>VirginEngine v${virginEngineVersion}</title>`,
  );

  await Bun.write(`./editor/app/indexUpdated.html`, htmlText);
}

async function dev() {
  const html = await import("./indexUpdated.html");

  const buildListener = fs.watch(`build`, { recursive: true }, async () => {
    await Bun.$`bun fmt build`;
    server.stop(true);
    buildListener.close();
    coreListener.close();
    dev();
  });

  const coreListener = fs.watch(`core`, { recursive: true }, async () => {
    await Bun.$`bun fmt core`;
    await buildCore();
  });

  const server = Bun.serve({
    routes: {
      "/": html.default,
    },
    development: { hmr: true },
  });
}
