/// <reference types="bun" />

import { minify } from "terser";

export async function buildCore() {
  const { outputs } = await Bun.build({
    entrypoints: [`./core/core.js`],
    minify: false,
    target: `browser`,
  });

  let text = await outputs[0].text();
  text = text.replace(/^.*console\.log\(`Engine:.*\n?/gm, ``);
  text = await minifyJs(text);
  text = JSON.stringify(text);
  await Bun.write(`./editor/build/core.js`, `export const core = ${text}`);
}

async function minifyJs(js: string): Promise<string> {
  const newJs = (
    await minify(js, {
      module: false,
      ecma: 2025,
      // compress: true,
      compress: {},
      // {
      //   passes: 10,
      //   toplevel: false,

      //   // remove debugging code
      //   drop_console: false,
      //   drop_debugger: true,

      //   // more aggressive transformations
      //   unsafe: false,
      //   unsafe_arrows: false,
      //   unsafe_comps: false,
      //   pure_getters: false,

      //   // optional extra optimizations
      //   hoist_props: false,
      //   reduce_funcs: false,
      //   reduce_vars: false,
      //   collapse_vars: false,
      //   inline: false,
      // },
      mangle: {
        keep_classnames: true,
        reserved: ["Node", `VirginEngine`],
      },
      format: {
        comments: false,
      },
    })
  ).code;
  if (!newJs) throw new Error(`Error minifing core with terser!`);
  return newJs;
}
