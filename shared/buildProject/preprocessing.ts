import { type BuildObject } from "./buildProject";
import { serializeNode } from "./serialize";
import { type TObj } from "../../editor/lib/types";

let assetsPathsI: number;
let build!: BuildObject;
let files: TObj<any>;
let mediaPaths: AssetPathOut[];
let nodes: TObj<any>[];

export function preprocessing(buildObject: BuildObject): string[] {
  build = buildObject;
  assetsPathsI = 0;
  files = build.files;
  mediaPaths = [];

  nodes = getAllNodes(files);

  const declarations: string[] = optimizeAssets();

  moveScenes();

  deleteEmptyFolders(files, `files`, files);

  if (Object.keys(files).length > 1) {
    console.warn(`Files should be empty! files:`, files);
  }

  return declarations;
}

function optimizeAssets(): string[] {
  setAssetsPaths(files, `files`);

  // replace node used assets with optimized paths
  for (const node of nodes) {
    optimizeNode(node);
  }

  const classDeclarations: string[] = moveNodeScripts();
  const prefabDeclarations: string[] = moveUsedAssets(files, `files`);

  return [...classDeclarations, ...prefabDeclarations];
}

function setAssetsPaths(file: TObj<any>, path: string): void {
  if ([`img`, `audio`, `node`].includes(file.type)) {
    mediaPaths.push({
      prevPath: path,
      newI: assetsPathsI,
      newName: `___${assetsPathsI}`,
      file: file,
      isUsed: false,
    });
    assetsPathsI++;
  } else {
    for (const key in file) {
      if (typeof file[key] === `object` && path !== `files.Scenes`) {
        setAssetsPaths(file[key], `${path}.${key}`);
      }
    }
  }
}

// it need to be node
function optimizeNode(node: TObj<any>): void {
  if (node.sprite?.path) {
    const inp = mediaPaths.find((inp) => inp.prevPath === node.sprite.path);
    if (!inp) throw new Error(`BuildError: can't find path when optiming nodes sprite!`);
    node.sprite.path = String(inp.newI);
    inp.isUsed = true;
  }
  if (node.audio?.path) {
    const inp = mediaPaths.find((inp) => inp.prevPath === node.audio.path);
    if (!inp) throw new Error(`BuildError: can't find path when optiming nodes audio!`);
    node.audio.path = inp.newName;
    inp.isUsed = true;
  }
  // for script replace `file("some.path")` to `_new.path`
  if (node.script?.includes(`file(`)) {
    for (const inp of mediaPaths) {
      if (inp.file.type !== `node`) continue;

      const original = node.script;

      node.script = node.script
        .replaceAll(`file("${inp.prevPath}")`, inp.newName)
        .replaceAll(`file('${inp.prevPath}')`, inp.newName)
        .replaceAll(`file(\`${inp.prevPath}\`)`, inp.newName);

      if (node.script !== original) {
        inp.isUsed = true;
      }
    }
  }
}

function moveNodeScripts(): string[] {
  const classDeclarations: string[] = [];
  const classes: Map<string, string> = new Map();

  for (const node of nodes) {
    const script = node.script;

    if (!script) continue;

    const className = script.match(/^class\s+([A-Za-z_$][\w$]*)\b/)?.[1];

    if (!className) throw new Error(`Script must start with a named class.`);

    const previous = classes.get(className);

    if (previous !== undefined && previous !== script)
      throw new Error(`Conflicting script class: ${className}`);

    if (previous === undefined) {
      classes.set(className, script);
      classDeclarations.push(script);
    }

    node.script = className;
  }

  return classDeclarations;
}

function moveUsedAssets(file: TObj<any>, path: string): string[] {
  const prefabDeclarations: string[] = [];

  if ([`img`, `audio`, `node`].includes(file.type)) {
    // move asset if is used
    const mp = mediaPaths.find((mp) => mp.prevPath === path);
    if (!mp) throw new Error(`BuildError: can't find path when optimizing nodes!`);
    if (mp.isUsed) {
      if (file.type === `img`) {
        build.images.set(String(mp.newI), mp.file);
      } else if (file.type === `audio`) {
        build.audio.set(String(mp.newI), mp.file);
      } else {
        // don't stringify script reference
        const serializedFile = serializeNode(mp.file);

        prefabDeclarations.push(`const ${mp.newName} = ${serializedFile};`);
      }
    }

    // find parrent & delete current asset, because used or not
    let parent = files;
    for (const sub of path.split(`.`).slice(1, -1)) {
      parent = parent[sub];
    }
    delete parent[path.split(`.`).at(-1)!];
  } else {
    for (const key in file) {
      if (typeof file[key] === `object` && file.type !== `scene`) {
        prefabDeclarations.push(...moveUsedAssets(file[key], `${path}.${key}`));
      }
    }
  }

  return prefabDeclarations;
}

function moveScenes(): void {
  const scenes = files.Scenes;
  delete scenes.type;
  build.scenes = scenes;
  delete files.Scenes;
}

function deleteEmptyFolders(parent: TObj<any>, key: string, file: TObj<any>): void {
  for (const key in file) {
    if (typeof file[key] === `object` && file[key].type === `folder`) {
      if (Object.keys(file[key]).length <= 1) {
        delete file[key];
      } else {
        deleteEmptyFolders(file, key, file[key]);
      }
    }
  }

  // this make sure that file will be deleted if is empty after moving media
  if (Object.keys(file).length <= 1) {
    delete parent[key];
  }
}

// returns nodes from scenes and files (prefabs), but not scenes
function getAllNodes(file: TObj<any>): TObj<any>[] {
  const nodes: TObj<any>[] = [];

  if (file.type === `folder`) {
    for (const key in file) {
      if (typeof file[key] === `object`) {
        nodes.push(...getAllNodes(file[key]));
      }
    }
  } else if (file.type === `node` || file.type === `scene`) {
    for (const child of file.children ?? []) {
      nodes.push(...getAllNodes(child));
    }

    if (file.type === `node`) nodes.push(file);
  }

  return nodes;
}

type AssetPathOut = { prevPath: string; newI: number; newName: string; file: any; isUsed: boolean };
