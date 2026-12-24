import { type SceneProps } from "../classes/Scene";
import { type Node } from "../components/Node";

declare const REPLACE_DEVELOPMENT: boolean;
declare const REPLACE_PERFORMANCE_INFO: boolean;
declare const REPLACE_SCENES: TObj<any>;
declare const REPLACE_IMAGES: TObj<any>;

// canvas
// @ts-ignore
export const ctx: CanvasRenderingContext2D = document.getElementById(`REPLACE_CANVAS_ID`).getContext(`2d`);

// every thing when production and performanceInfo is used will be removed in comptime via terser.
// ts-ignore is needed for "unused" objects and it will look strange but we make it for less bundle size.
export const development: boolean = REPLACE_DEVELOPMENT;
export const performanceInfo: boolean = REPLACE_PERFORMANCE_INFO;

// files
export const scenes: TObj<SceneProps> = REPLACE_SCENES;
export const images: TObj<any> = REPLACE_IMAGES;

// nodes
export const nodes: Node[] = [];
export const activeNodes: Node[] = [];
export const visibleNodes: Node[] = [];

// log
// @ts-ignore
export const Log: TLog = performanceInfo && {
  updates: 0,
  updatesTemp: 0,
  frames: 0,
  framesTemp: 0,
  timer: 0,
};

export const Camera = {
  xOffset: 0,
  yOffset: 0,
};

// types
type TLog = { updates: number; updatesTemp: number; frames: number; framesTemp: number; timer: number };

export type Vector2 = { x: number; y: number };
export type TObj<T> = Record<string, T>;
