import { type TObj } from "./types";

export function deepCopy<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function setCursorPointer(pointer: boolean): void {
  document.body.style.cursor = pointer ? `pointer` : ``;
}

export function downloadFile(name: string, text: string): void {
  const elemnet = document.createElement(`a`);
  elemnet.href = `data:text;charset=utf-8,${encodeURIComponent(text)}`;
  elemnet.download = name;
  elemnet.click();
}

export function isValidName(name: string, allowSpace?: boolean): boolean {
  return (allowSpace ? /^[a-zA-Z0-9_\s]+$/ : /^[a-zA-Z0-9_]+$/).test(name);
}

export function camelToTitleCase(text: string): string {
  return capitalize(text.replace(/([a-z])([A-Z])/g, `$1 $2`));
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

// zig-like switch
export function zswitch<T>(value: number | string, rest: TObj<() => T>): T {
  return (rest[value] ?? rest.else)();
}

// resizeSrcImage: https://github.com/kubashh/VirginEngine/blob/326d97f26e3b892578ae7fb809d4c7666a034385/src/lib/util.ts
