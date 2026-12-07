import { type TObj } from "../lib/types";
import { type BuildObject } from "./buildProject";

let assetsPathsI: number;
let build!: BuildObject;
let files: TObj<any>;
let mediaPaths: AssetPathOut[];
let nodes: TObj<any>[];

export function preprocessing(buildObject: BuildObject) {
  build = buildObject;
  assetsPathsI = 0;
  files = build.files;
  mediaPaths = [];

  nodes = getAllNodes(files);
  console.log(nodes);

  legacyNodeAndScenesChildrenToNewSystem();
  optimizeAssets();

  moveScenes();

  deleteEmptyFolders(files, `files`, files);

  if (Object.keys(files).length > 1) {
    console.warn(`Files should be empty! files:`, files);
  }
}

function optimizeAssets() {
  setAssetsPaths(files, `files`);

  // replace node used assets with optimized paths
  for (const node of nodes) {
    optimizeNode(node);
  }

  moveNodeScripts();
  moveUsedAssets(files, `files`);
}

function setAssetsPaths(file: TObj<any>, path: string) {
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
function optimizeNode(node: TObj<any>) {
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
    const inps = mediaPaths.filter((inp) => inp.file.type === `node`);
    for (const inp of inps) {
      node.script = node.script
        .replaceAll(`file(\`${inp.prevPath}\`)`, inp.newName)
        .replaceAll(`file("${inp.prevPath}")`, inp.newName)
        .replaceAll(`file('${inp.prevPath}')`, inp.newName);
      inp.isUsed = true;
    }
  }
}

function moveNodeScripts() {
  for (const node of nodes) {
    const script = node.script;
    if (!script) continue;
    if (script.startsWith(`class`)) {
      const match = script.match(/\bclass\s+([A-Za-z_$][\w$]*)\b/);
      const className = match?.[1];
      if (!className) throw new Error(`this class doesn't have name!\n${script}`);
      build.declarations.push(script);
      node.script = className;
    } else {
      throw new Error(`Script must starts with 'class' key word!`);
    }
  }
}

function moveUsedAssets(file: TObj<any>, path: string) {
  if ([`img`, `audio`, `node`].includes(file.type)) {
    // move asset if is used
    const mp = mediaPaths.find((mp) => mp.prevPath === path);
    if (!mp) throw new Error(`BuildError: can't find path when optimizing nodes!`);
    if (mp.isUsed) {
      if (file.type === `img`) {
        build.images[mp.newI] = mp.file;
      } else if (file.type === `audio`) {
        build.audio[mp.newI] = mp.file;
      } else {
        // don't stringify script reference
        const serializedFile = JSON.stringify(mp.file, (key, value) =>
          key === `script` ? `REPLACE_SCRIPT` : value,
        ).replace(/[\"\']REPLACE_SCRIPT[\"\']/, mp.file.script);

        build.declarations.push(`const ${mp.newName} = ${serializedFile};`);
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
        moveUsedAssets(file[key], `${path}.${key}`);
      }
    }
  }
}

function moveScenes() {
  const scenes = files.Scenes;
  delete scenes.type;
  build.scenes = scenes;
  delete files.Scenes;
}

function deleteEmptyFolders(parent: TObj<any>, key: string, file: TObj<any>) {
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

// temp bridge of current file system and new Node based
function legacyNodeAndScenesChildrenToNewSystem() {
  const scenes: TObj<any>[] = Object.values<any>(files.Scenes).filter((value) => value !== `folder`);

  for (const node of [...nodes, ...scenes]) {
    node.children = [];
    for (const key in node) {
      if (key[0].toUpperCase() === key[0]) {
        node.children.push(node[key]);
        delete node[key];
      }
    }
  }
}

// returns nodes from scenes and files (prefabs), but not scenes
function getAllNodes(file: TObj<any>): TObj<any>[] {
  const nodes: TObj<any>[] = [];

  for (const key in file) {
    if (typeof file[key] === `object`) {
      if ([`folder`, `node`, `scene`].includes(file.type)) {
        nodes.push(...getAllNodes(file[key]));
      }
      // else if ([`node`, `scene`].includes(file.type) && file.children) {
      //   nodes.push(...getAllNodes(file.children));
      // }
    }
  }

  if (file.type === `node`) nodes.push(file);
  return nodes;
}

type AssetPathOut = { prevPath: string; newI: number; newName: string; file: any; isUsed: boolean };
