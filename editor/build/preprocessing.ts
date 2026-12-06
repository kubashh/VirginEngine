import { type BuildObject } from "./buildProject";

let assetsPathsI: number;
let build!: BuildObject;
let files: TObj<any>;
let mediaPaths: AssetPathOut[];

export function preprocessing(buildObject: BuildObject) {
  build = buildObject;
  assetsPathsI = 0;
  files = build.files;
  mediaPaths = [];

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
  for (const node of getAllNodes(files)) {
    optimizeNode(node);
  }

  moveUsedAssets(files, `files`);
}

function setAssetsPaths(file: TObj<any>, path: string) {
  if (file.type === `img` || file.type === `audio` || file.type === `node`) {
    mediaPaths.push({
      prevPath: path,
      newI: assetsPathsI,
      newPath: `${assetsPathsI}`,
      file: file,
      isUsed: false, //file.type === `node`, // temp set node to used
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
    node.sprite.path = inp.newPath;
    inp.isUsed = true;
  }
  if (node.audio?.path) {
    const inp = mediaPaths.find((inp) => inp.prevPath === node.audio.path);
    if (!inp) throw new Error(`BuildError: can't find path when optiming nodes audio!`);
    node.audio.path = inp.newPath;
    inp.isUsed = true;
  }
  // for script replace `file("some.path")` to `_new.path`
  if (node.script?.includes(`file(`)) {
    const inps = mediaPaths.filter((inp) => inp.file.type === `node`);
    for (const inp of inps) {
      node.script = node.script
        .replaceAll(`file(\`${inp.prevPath}\`)`, `___` + inp.newPath)
        .replaceAll(`file("${inp.prevPath}")`, `___` + JSON.stringify(inp.newPath))
        .replaceAll(`file('${inp.prevPath}')`, `___` + inp.newPath);
      inp.isUsed = true;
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
        build.declarations.push(`const ___${mp.newPath} = ${JSON.stringify(mp.file)};`);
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

// returns nodes from scenes and files (prefabs), but not scenes
function getAllNodes(file: TObj<any>): TObj<any>[] {
  const nodes: TObj<any>[] = [];

  for (const key in file) {
    if (typeof file[key] === `object` && [`folder`, `node`, `scene`].includes(file.type)) {
      nodes.push(...getAllNodes(file[key]));
    }
  }

  if (file.type === `node`) nodes.push(file);
  return nodes;
}

type AssetPathOut = { prevPath: string; newI: number; newPath: string; file: any; isUsed: boolean };
