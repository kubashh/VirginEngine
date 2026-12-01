import type { Node } from "../components/Node";

// @ts-ignore
DECLARATIONS;

declare const REPLACE_SCENES: TObj<any>;
declare const REPLACE_IMAGES: TObj<any>;
declare const REPLACE_AUDIO: TObj<any>;
declare const REPLACE_PERFORMANCE_INFO: boolean;

// canvas
// @ts-ignore
export const ctx: CanvasRenderingContext2D = document.getElementById(`REPLACE_CANVAS_ID`).getContext(`2d`);

// files
export const scenes: TObj<any> = REPLACE_SCENES;
export const images: TObj<any> = REPLACE_IMAGES;
export const audio: TObj<any> = REPLACE_AUDIO;

// events
export const events: TObj<boolean> = {};
export const eventsHover: TObj<boolean> = {};

// nodes
export const nodes: Node[] = [];

// log
// every thing when performanceInfo is used will be removed in comptime via terser.
// ts-ignore is needed for "unused" objects and it will look strange but we make it for less bundle size.
export const performanceInfo = REPLACE_PERFORMANCE_INFO;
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

export type TObj<T> = Record<string, T>;
