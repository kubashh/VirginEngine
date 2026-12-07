import { type TFile, type TObj } from "./types";
import { files, keywords } from "./consts";

export function deepCopy<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function setCursorPointer(pointer: boolean) {
  document.body.style.cursor = pointer ? `pointer` : ``;
}

export function downloadFile(name: string, text: string) {
  const elemnet = document.createElement(`a`);
  elemnet.href = `data:text;charset=utf-8,${encodeURIComponent(text)}`;
  elemnet.download = name;
  elemnet.click();
}

export function isValidName(name: string): boolean {
  return /^[a-z0-9_]+$/i.test(name);
}

export function camelToTitleCase(text: string): string {
  return capitalize(text.replace(/([a-z])([A-Z])/g, `$1 $2`));
}

export function isCustomProp(text: string): boolean {
  return !isCapitalized(text) && !keywords.includes(text);
}

export function isCapitalized(name: string): boolean {
  return /^[A-Z]/.test(name);
}

export function capitalize(str: string): string {
  return str.replace(/^./, (char) => char.toUpperCase());
}
export function decapitalize(str: string): string {
  return str.replace(/^./, (char) => char.toLowerCase());
}

// get file by path
export function fileFromPath(path: string): TFile {
  return path
    .split(`.`)
    .slice(1)
    .reduce((prev, key) => prev[key], files);
}

// zig-like switch
export function zswitch<T>(value: number | string, rest: TObj<() => T>) {
  return (rest[value] ?? rest.else)();
}

// resizeSrcImage: https://github.com/kubashh/VirginEngine/blob/326d97f26e3b892578ae7fb809d4c7666a034385/src/lib/util.ts
