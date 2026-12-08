import { minify, type MinifyOptions } from "terser";
import { core } from "./core";
import { type TFileImg, type TObj } from "../lib/types";
import { minifyImageSrc } from "./util";
import { type BuildObject } from "./buildProject";
import { serializeNode } from "./serialize";
import { preprocessing } from "./preprocessing";

const minifyOptions: MinifyOptions = {
  module: true, // size -10%
  ecma: 2025,
  // compress: true,
  compress: {
    passes: 10,
    toplevel: true,

    // remove debugging code
    drop_console: true,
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
    inline: 3,
  },
  mangle: true,
  format: {
    comments: false,
  },
};

export async function buildJs(options: BuildObject): Promise<string> {
  const validCore = await buildValidCore(options);

  if (!options.production) return validCore;

  const out = await minify(validCore, minifyOptions);

  if (!out.code) throw Error(JSON.stringify(out));

  return out.code;
}

async function buildValidCore(options: BuildObject): Promise<string> {
  const preprocessingDeclarations = preprocessing(options);

  const images: string = await imagesToString(options.images);
  const audioDeclarations: string[] = Object.keys(options.audio).map(
    (key) => `const ___${key} = ${JSON.stringify(options.audio[key].src)};`,
  );
  const scenes: string = serializeNode(options.scenes);

  const replacements: Record<string, string> = {
    REPLACE_DEVELOPMENT: String(!options.production),
    REPLACE_PERFORMANCE_INFO: String(options.performanceInfo),
    REPLACE_IMAGES: images,
    REPLACE_SCENES: scenes,
    REPLACE_STARTING_SCENE_NAME: options.startingSceneName,
    REPLACE_CANVAS_ID: options.hydrate || `canvas`,
  };

  return [
    ...audioDeclarations,
    ...preprocessingDeclarations,

    core.replace(
      /REPLACE_DEVELOPMENT|REPLACE_PERFORMANCE_INFO|REPLACE_IMAGES|REPLACE_SCENES|REPLACE_STARTING_SCENE_NAME|REPLACE_CANVAS_ID/g,
      (key) => replacements[key],
    ),
  ].join("\n");
}

async function imagesToString(files: TObj<TFileImg>): Promise<string> {
  const entries = await Promise.all(
    Object.entries(files).map(async ([key, file]) => {
      return [key, await minifyImageSrc(file.src, file.quality)];
    }),
  );

  return JSON.stringify(Object.fromEntries(entries));
}
