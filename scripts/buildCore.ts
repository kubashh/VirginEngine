/// <reference types="bun" />

import { apiList } from "../shared/apiList";
import { minifyJs } from "../shared/minify/minifyJs";

export async function buildCore(): Promise<void> {
  const { outputs } = await Bun.build({
    entrypoints: [`./core/core.js`],
    minify: false,
    target: `browser`,
  });

  let text = await outputs[0].text();
  text = await minifyJs(text, {
    dropConsole: false,
    inline: false,
    api: apiList,
  });
  text = text.replace(/export\s*\{([^}]*)\};/g, ``);
  text = JSON.stringify(text);
  await Bun.write(`./shared/buildProject/core.js`, `export const core = ${text}`);
}
