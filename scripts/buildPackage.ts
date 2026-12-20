import { version } from "../package.json";
import { apiList } from "../shared/apiList";
import { minifyJs } from "../shared/minify/minifyJs";

const { outputs } = await Bun.build({
  entrypoints: [`./package/virginengine.ts`],
  minify: true,
  target: `node`, // less bundle and runs on server
});

// await Bun.$`bun build package/virginengine.ts --outdir=package --minify`;
const code = await outputs[0].text();
const minCode = await minifyJs(code, {
  dropConsole: !process.argv.includes(`--dev`),
  inline: true,
  api: apiList,
});

await Bun.write(`./package/virginengine.js`, minCode);

// update package version
const packageJson = await Bun.file(`./package/package.json`).text();
await Bun.write(
  `./package/package.json`,
  packageJson.replace(/"version": ".*?"/, `"version": "${version}"`),
);
