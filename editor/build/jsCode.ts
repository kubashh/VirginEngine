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
  const images = await imagesOrAudioToString(options.images);
  const audio = await imagesOrAudioToString(options.audio);
  const scenesArr = await Array.fromAsync(scenesToString(options.scenes, ``, ``));
  const scenes = scenesArr.join(``);

  const validCore =
    declarations.join(``) +
    core
      .replace(`REPLACE_IMAGES`, images)
      .replace(`REPLACE_AUDIO`, audio)
      .replace(`REPLACE_SCENES`, scenes)
      .replace(`REPLACE_STARTING_SCENE_NAME`, options.startingSceneName)
      .replace(`REPLACE_CANVAS_ID`, options.hydrate || `canvas`)
      .replace(`REPLACE_PERFORMANCE_INFO`, String(options.performanceInfo));

  options.declarations.length = 0;

  return validCore;
}

async function imagesOrAudioToString(files: TObj<TFileImg | TFileAudio>): Promise<string> {
  const arr: (string | Promise<string>)[] = [`{`];
  for (const key in files) {
    arr.push(
      `${key}:"`,
      files[key].type === `img` ? optymalizeImageSrc(files[key].src, files[key].quality) : files[key].src,
      `",`,
    );
  }

  arr[arr.length - 1] = `"}`; // replace `",` with `"}`
  const syncArr = await Array.fromAsync(arr);

  return syncArr.join(``);
}

function scenesToString(
  data: TObj<any> | string,
  name: string,
  type: string,
): (string | Promise<string>)[] {
  if (typeof data === `string`) {
    if (name === `script`) {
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
  }
  if (typeof data !== `object`) {
    return [type === `node` && isCustomProp(name!) ? data : JSON.stringify(data)];
  }

  if (Array.isArray(data)) {
    throw new Error(`Unexpected array in Scenes!`);
  }

  if (data.type === `enum`) {
    return [JSON.stringify(data.selected)];
  }

  return [
    `{`,
    ...Object.keys(data)
      .filter((key) => key !== `type`)
      .reduce(
        (prev, key) => {
          return [...prev, `${key}:`, ...scenesToString(data[key], key, data.type), `,`];
        },
        [] as (string | Promise<string>)[],
      )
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
