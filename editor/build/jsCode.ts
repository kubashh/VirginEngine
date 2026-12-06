import { minify, type MinifyOptions } from "terser";
import { keywords, optymalizeImageSrc } from "./util";
import { core } from "./core";
import { type BuildObject } from "./buildProject";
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
  const scenesArr = scenesToString(options.scenes, ``, ``);
  const scenes = scenesArr.join(``);

  const validCore =
    declarations.join(``) +
    core
      .replace(`REPLACE_IMAGES`, images)
      .replace(`REPLACE_SCENES`, scenes)
      .replace(`REPLACE_STARTING_SCENE_NAME`, options.startingSceneName)
      .replace(`REPLACE_CANVAS_ID`, options.hydrate || `canvas`)
      .replace(`REPLACE_PERFORMANCE_INFO`, String(options.performanceInfo));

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

function scenesToString(data: TObj<any> | string, name: string, type: string): string[] {
  if (typeof data !== `object`) {
    if (typeof data === `string` && name === `script`) {
      if (data.startsWith(`class`)) {
        const match = data.match(/\bclass\s+([A-Za-z_$][\w$]*)\b/);
        const className = match?.[1];
        if (!className) throw new Error(`this class doesn't have name!\n${data}`);
        declarations.push(data);
        return [className];
      } else {
        throw new Error(`Script must starts with 'class' key word!`);
      }
    }
    return [type === `node` && isCustomProp(name!) ? data : JSON.stringify(data)];
  }

  if (Array.isArray(data)) {
    throw new Error(`Unexpected array in Scenes!`);
  }

  // compile { type: `audio`, path: string, loop: boolean } into { src: string, loop: boolean }
  if (name === `audio`) {
    return [`{src:${data.path},loop:${data.loop || false}}`]; // later remove false
    // TODO compile { type: `img`, path: string } into { src: string }
  } else if (name === `sprite`) {
    return [`{path:${data.path}}`];
  } else if (data.type === `enum`) {
    return [JSON.stringify(data.selected)];
  }

  return [
    `{`,
    ...Object.keys(data)
      .filter((key) => key !== `type`)
      .reduce((prev, key) => {
        return [...prev, `${key}:`, ...scenesToString(data[key], key, data.type), `,`];
      }, [] as string[])
      .slice(0, -1),
    `}`,
  ];
}

function isCustomProp(text: string) {
  return !/^[A-Z]/.test(text) && !keywords.includes(text);
}

// types

type TFileImg = { type: `img`; src: string; quality: number };
type TFileAudio = { type: `audio`; src: string };
// type TFileScene = { type: `scene` } & TObj<TFileNode>;
// type TFileNode = { type: `node` } & TObj<any>;
