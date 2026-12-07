import { PerformanceInfo } from "./PerformanceInfo";
import { ctx, nodes, Log, performanceInfo, images } from "../values/consts";
import { Scene } from "./Scene";
import { keysDown, keysUp, mouseButtonsDown, mouseButtonsUp } from "./Input";
import { updateTimers } from "./Timer";

let engineRunning: boolean = false;
let renderFrameId: number = 0;

let engineVtimeScale: number = 1;
let engineMsdiv: number = 1;
let engineLastTime: number = 0;

export class VirginEngine {
  // API
  public static updateDelta: number = 1 / 60;

  // API time
  // static readonly renderDelta: number = 1 / 60; TODO make actual value here
  static get timeScale() {
    return engineVtimeScale;
  }

  static set timeScale(scale: number) {
    engineVtimeScale = scale;
    VirginEngine.updateDelta = 1 / (60 * engineVtimeScale);
    const ms = 1000 * VirginEngine.updateDelta;
    engineMsdiv = 1 / ms;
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
    Scene.current?.close();
    Scene.current = new Scene(name);
  }

  // API quit game
  static quit() {
    engineRunning = false;
    cancelAnimationFrame(renderFrameId);
    Scene.current.close();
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
  let delta = 0;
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
        PerformanceInfo.updateTimer.reset();
        PerformanceInfo.renderTimer.reset();
      }
    }

    await new Promise((r) => setTimeout(r, 0)); // browser can repaint
  }
}

async function loadAssets() {
  const toLoad: Promise<void>[] = [];

  // images
  for (const key in images) {
    toLoad.push(
      new Promise((resolve) => {
        const img = new Image();
        img.src = images[key];
        img.onload = () => {
          img.onload = null;
          images[key] = img;
          resolve();
        };
      }),
    );
  }

  // audio
  // for (const key in audio) {
  //   const value = audio[key];
  //   audio[key] = new Audio(value);
  //   audio[key].onload = null;
  // }

  return Promise.allSettled(toLoad);
}

//
// update
//

function update() {
  updateTimers();

  if (performanceInfo) {
    PerformanceInfo.updateTimer.measure({ Nodes: updateNodes, Physics: updatePhysics });
  } else {
    updatePhysics();
    updateNodes();
  }

  // clear events pressed
  keysDown.clear();
  keysUp.clear();
  mouseButtonsDown.clear();
  mouseButtonsUp.clear();
}

function updateNodes() {
  // @ts-ignore
  // for (const node of nodesToUpdate) node.scriptInstance.update();
  for (const node of nodes) if (node.active) node.scriptInstance?.update?.();
}

function updatePhysics() {
  for (const node of nodes) if (node.active) node.physics?.update();
}

//
// render
//

function render() {
  if (!engineRunning) return;

  // clear ctx
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  if (performanceInfo) {
    PerformanceInfo.renderTimer.measure({
      Nodes: renderNodes,
      Sprite: renderSprite,
      Text: renderText,
    });
    PerformanceInfo.renderPerformanceInfo();
    Log.framesTemp++;
  } else {
    renderNodes();
    renderSprite();
    renderText();
  }

  // recall render
  renderFrameId = requestAnimationFrame(render);
}

function renderNodes() {
  for (const node of nodes) if (node.active && node.visible) node.scriptInstance?.render?.();
}

function renderSprite() {
  for (const node of nodes) if (node.active && node.visible) node.sprite?.render();
}

function renderText() {
  for (const node of nodes) if (node.active && node.visible) node.text?.render();
}
