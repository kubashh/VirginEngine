import { PerformanceInfo } from "./PerformanceInfo";
import {
  ctx,
  Log,
  performanceInfo,
  images,
  activeNodes,
  visibleNodes,
  development,
  scenes,
} from "../values/consts";
import { Scene } from "./Scene";
import { keysDown, keysUp, mouseButtonsDown, mouseButtonsUp } from "./Input";
import { updateTimers } from "./Timer";
import { renderOrderDirty, updateRenderOrder } from "../components/Node";

const UPDATE_RATE = 60;
const UPDATE_DELTA = 1 / UPDATE_RATE;

let engineRunning: boolean = false;
let renderFrameId: number = 0;

let engineVtimeScale: number = 1;
let engineMsdiv: number = 1;
let engineLastTime: number = 0;

export class VirginEngine {
  // API
  public static updateDelta: number = UPDATE_DELTA;

  // API time
  // static readonly renderDelta: number = 1 / 60; TODO make actual value here
  static get timeScale() {
    return engineVtimeScale;
  }

  static set timeScale(scale: number) {
    if (development && (!Number.isFinite(scale) || scale < 0)) {
      throw new Error(`Invalid timeScale`);
    }

    engineVtimeScale = scale;
    engineMsdiv = (UPDATE_RATE * scale) / 1000;

    engineLastTime = performance.now();
  }

  // API full screen
  static get fullScreen(): boolean {
    return !!document.fullscreenElement;
  }

  static setFullScreen(show: boolean): Promise<void> {
    return show ? document.documentElement.requestFullscreen() : document.exitFullscreen();
  }

  // API load scene
  static async loadScene(name: string): Promise<void> {
    const props = scenes[name];
    if (development && !props) throw new Error(`No such scene "${name}"!`);

    Scene.current?.close();

    Scene.current = new Scene(props);

    VirginEngine.timeScale = 1;
  }

  // API quit game
  static quit() {
    engineRunning = false;
    cancelAnimationFrame(renderFrameId);
    Scene.current?.close();
    Scene.current = undefined;
  }
}

//
// run engine
//

export async function run() {
  engineRunning = true;
  await loadAssets(); // need load assets before scene
  await VirginEngine.loadScene(`REPLACE_STARTING_SCENE_NAME`);

  requestAnimationFrame(render);

  performanceInfo && (Log.timer = performance.now());
  performanceInfo && (Log.updatesTemp = 0);
  let delta: number = 0;
  while (engineRunning) {
    const now = performance.now();
    delta += (now - engineLastTime) * engineMsdiv; // minimal performance boost
    engineLastTime = now;
    if (delta > 60) delta = 60;

    while (delta >= 1) {
      update();
      performanceInfo && Log.updatesTemp++;
      delta--;
    }

    // log performance info
    if (performanceInfo && now - Log.timer > 2000) {
      Log.timer += 2000;
      if (performanceInfo) {
        Log.updates = Log.updatesTemp >> 1;
        Log.frames = Log.framesTemp >> 1;
        Log.updatesTemp = 0;
        Log.framesTemp = 0;
      }
    }

    await new Promise((r) => setTimeout(r, 0)); // browser can repaint
  }
}

function loadAssets(): Promise<PromiseSettledResult<void>[]> {
  const toLoad: Promise<void>[] = [];

  // images
  for (const key in images) {
    toLoad.push(
      new Promise((resolve, reject) => {
        const img = new Image();
        img.src = images[key];
        img.onload = () => {
          img.onload = null;
          img.onerror = null;
          images[key] = img;
          resolve();
        };

        img.onerror = () => {
          img.onload = null;
          img.onerror = null;

          reject(new Error(`Failed to load image "${key}"`));
        };
      }),
    );
  }

  // todo not important if texture not found replace it with black box
  return Promise.allSettled(toLoad);
}

//
// update
//

function update() {
  const scene = Scene.current;

  updateTimers();

  // if (performanceInfo) {
  //   PerformanceInfo.updateTimer.measure({ Nodes: updateNodes, Physics: updatePhysics });
  // }

  for (const node of activeNodes) {
    // if scene changed, maybe later implement it before calling update() in run ane finish update and then load scene for perf reasons
    if (Scene.current !== scene) return;

    node.scriptInstance?.update?.();
    node.physics?.update();
  }

  // clear events pressed
  keysDown.clear();
  keysUp.clear();
  mouseButtonsDown.clear();
  mouseButtonsUp.clear();
}

//
// render
//

function render() {
  if (!engineRunning) return;
  if (renderOrderDirty) updateRenderOrder();

  // clear ctx
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  for (const node of visibleNodes) {
    node.scriptInstance?.render?.();
    node.sprite?.render();
    node.text?.render();
  }
  if (performanceInfo) {
    PerformanceInfo.renderPerformanceInfo();
    Log.framesTemp++;
  }

  // recall render
  renderFrameId = requestAnimationFrame(render);
}
