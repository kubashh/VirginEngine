import { minify, type MinifyOptions } from "terser";

export async function minifyJs(code: string, options: MinifyJsOptions): Promise<string> {
  code = removeReactDevtoolsThings(code);

  // minify with terser. this is another optimalization (first was bun)
  const minifyOptions: MinifyOptions = {
    module: true,
    ecma: 2025,
    // compress: true,
    compress: {
      passes: 10,
      toplevel: true,

      // remove debugging code
      drop_console: options.dropConsole,
      drop_debugger: true,

      // more aggressive transformations
      unsafe: true,
      unsafe_arrows: true,
      unsafe_comps: false,
      pure_getters: true,

      // optional extra optimizations
      hoist_props: true,
      reduce_funcs: true,
      reduce_vars: true,
      collapse_vars: true,
      inline: options.inline ? 3 : false,
    },
    mangle: options.api.length === 0 ? true : { reserved: options.api },
    format: {
      comments: false,
    },
  };

  const newCode = (await minify(code, minifyOptions)).code;
  if (!newCode) throw new Error(`Error minifing js with terser!`);
  if (code.length < newCode.length) throw new Error(`Minified code is larger!`);
  return (await minify(newCode)).code!;
}

// remove stupid __REACT_DEVTOOLS_GLOBAL_HOOK__
function removeReactDevtoolsThings(code: string): string {
  return code
    .replaceAll(/__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE\(.+?\)/g, ``)
    .replaceAll(`typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE`, `undefined`)
    .replaceAll(`typeof __REACT_DEVTOOLS_GLOBAL_HOOK__`, `undefined`)
    .replaceAll(`"__REACT_DEVTOOLS_GLOBAL_HOOK__",`, ``);
}

export type MinifyJsOptions = {
  dropConsole: boolean;
  inline: boolean;
  api: string[];
};
