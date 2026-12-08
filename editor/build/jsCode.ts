import { minify, type MinifyOptions } from "terser";
import { core } from "./core";
import { type TObj } from "../lib/types";
import { optymalizeImageSrc } from "./util";
import { type BuildObject } from "./buildProject";
import { serializeNode } from "./serialize";
import { preprocessing } from "./preprocessing";

let declarations!: string[];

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
  declarations = options.declarations;
  preprocessing(options);

  const validCore = await buildValidCore(options);

  if (!options.production) return validCore;

  const out = await minify(validCore, minifyOptions);

  if (!out.code) throw Error(JSON.stringify(out));

  return out.code;
}

async function buildValidCore(options: BuildObject): Promise<string> {
  const images = await imagesToString(options.images);
  audioToDeclarations(options.audio);
  const scenes = serializeNode(options.scenes);

  const validCore =
    declarations.join(``) +
    core
      .replace(`REPLACE_DEVELOPMENT`, String(!options.production))
      .replace(`REPLACE_PERFORMANCE_INFO`, String(options.performanceInfo))
      .replace(`REPLACE_IMAGES`, images)
      .replace(`REPLACE_SCENES`, scenes)
      .replace(`REPLACE_STARTING_SCENE_NAME`, options.startingSceneName)
      .replace(`REPLACE_CANVAS_ID`, options.hydrate || `canvas`);

  options.declarations.length = 0;

  return validCore;
}

async function imagesToString(files: TObj<TFileImg>): Promise<string> {
  const entries = await Promise.all(
    Object.entries(files).map(async ([key, file]) => {
      return [key, await optymalizeImageSrc(file.src, file.quality)] as const;
    }),
  );

  return JSON.stringify(Object.fromEntries(entries));
}

function audioToDeclarations(audio: TObj<TFileAudio>) {
  for (const key in audio) {
    declarations.push(`const ___${key} = ${JSON.stringify(audio[key].src)};`);
  }
}

// types

type TFileImg = { type: `img`; src: string; quality: number };
type TFileAudio = { type: `audio`; src: string };
// type TFileScene = { type: `scene` } & TObj<TFileNode>;
// type TFileNode = { type: `node` } & TObj<any>;
