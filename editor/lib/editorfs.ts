import { type TFile, type TFileFolder } from "./types";
import { files } from "./consts";

export function readFile<T = TFile>(path: string): T | null {
  return (
    (path
      .split(`.`)
      .slice(1)
      .reduce((prev, key) => prev[key], files) as T) || null
  );
}

export function existsFile(path: string): boolean {
  return !!readFile(path);
}

export function writeFile(path: string, file: TFile): void {
  const parent: TFileFolder = readFile(getDirname(path))!;
  const name: string = getFilename(path);
  parent[name] = file;
}

export function moveFile(path: string, newPath: string): void {
  const file = readFile(path);
  if (file) writeFile(newPath, file);
  deleteFile(path);
}

export function deleteFile(path: string): void {
  const parent: TFileFolder = readFile(getDirname(path))!;
  const name: string = getFilename(path);
  delete parent[name];
}

export function getFilename(path: string): string {
  return path.split(`.`).at(-1) || ``;
}
export function getDirname(path: string): string {
  return path.split(`.`).slice(0, -1).join(`.`);
}
export function joinPath(...paths: string[]): string {
  let newPath: string = ``;
  for (const path of paths) {
    newPath && (newPath += `.`);
    newPath += path;
  }
  return newPath;
}
