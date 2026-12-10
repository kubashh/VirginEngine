/// <reference types="bun" />

import { minify } from "terser";

export async function buildCore(): Promise<void> {
  const { outputs } = await Bun.build({
    entrypoints: [`./core/core.js`],
    minify: false,
    target: `browser`,
  });

  let text = await outputs[0].text();
  text = await minifyJs(text);
  text = text.replace(/export\s*\{([^}]*)\};/g, ``);
  text = JSON.stringify(text);
  await Bun.write(`./editor/build/core.js`, `export const core = ${text}`);
}

async function minifyJs(js: string): Promise<string> {
  const newJs = (
    await minify(js, {
      module: true,
      ecma: 2025,
      compress: {
        passes: 5,
        toplevel: true,
        // remove debugging code
        drop_console: !process.argv.includes(`dev`),
        drop_debugger: true,
        // more aggressive transformations
        unsafe: true,
        unsafe_arrows: true,
        unsafe_comps: true,
        pure_getters: true,
        // optional extra optimizations
        hoist_props: true,
        reduce_funcs: true,
        reduce_vars: true,
        collapse_vars: true,
        inline: false,
      },
      mangle: {
        keep_classnames: true,
        reserved: [
          `_gvas`,
          `wait`,
          `random`,
          `randomInt`,
          `lerp`,
          `Camera`,
          `Node`,
          `Enbeded`,
          `Input`,
          `VirginEngine`,
        ],
      },
    })
  ).code;
  if (!newJs) throw new Error(`Error minifing core with terser!`);
  return newJs;
}
