import { minify } from "terser";
import { version } from "../../package.json";

const { outputs } = await Bun.build({
  entrypoints: [`./package/virginengine.ts`],
  minify: true,
  target: `node`, // less bundle and runs on server
});

// await Bun.$`bun build package/virginengine.ts --outdir=package --minify`;
let code = await outputs[0].text();
const min = await minify(code, {
  module: true,
  ecma: 2025,
  compress: {
    passes: 5,
    toplevel: true,
    // remove debugging code
    drop_console: !process.argv.includes(`--dev`),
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
    reserved: [`Node`, `Input`, `VirginEngine`, `Camera`, `wait`, `random`, `randomInt`, `lerp`],
  },
});

if (!min.code) throw new Error(`error minifing with terser building package!`);

await Bun.write(`./package/virginengine.js`, min.code);

// update package version
const packageJson = await Bun.file(`./package/package.json`).text();
await Bun.write(
  `./package/package.json`,
  packageJson.replace(/"version": ".*?"/, `"version": "${version}"`),
);
