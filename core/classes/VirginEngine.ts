import { Timer } from "./Timer";
import { ctx, nodes, Log, performanceInfo, images } from "../values/consts";
import { Scene } from "./Scene";
import { wait } from "../core";
import { Input } from "./Input";

export class VirginEngine {
  private static running: boolean = false;
  private static renderFrameId: number = 0;

  static scene: Scene;

  private static vtimeScale: number = 1;
  private static msdiv: number = 1;
  private static lastTime: number = 0;

  static async run() {
    VirginEngine.running = true;
    await VirginEngine.loadAssets(); // need load assets before scene
    await VirginEngine.loadScene(`REPLACE_STARTING_SCENE_NAME`);

    requestAnimationFrame(VirginEngine.render);

    performanceInfo && (Log.timer = performance.now());
    performanceInfo && (Log.updatesTemp = 0);
    let delta = 0;
    while (VirginEngine.running) {
      const now = performance.now();
      delta += (now - VirginEngine.lastTime) * VirginEngine.msdiv; // minimal performance boost
      VirginEngine.lastTime = now;
      if (delta > 60) delta = 60;

      while (delta >= 1) {
        VirginEngine.update();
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
          Timer.updateTimer.reset();
          Timer.renderTimer.reset();
        }
      }

      await wait(0);
    }
  }

  private static async loadAssets() {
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

  private static update() {
    if (performanceInfo) {
      Timer.updateTimer.measure({ Nodes: VirginEngine.updateNodes, Physics: VirginEngine.updatePhysics });
    } else {
      VirginEngine.updatePhysics();
      VirginEngine.updateNodes();
    }

    // clear events pressed
    Input.keysDown.clear();
    Input.keysUp.clear();
    Input.mouseButtonsDown.clear();
    Input.mouseButtonsUp.clear();
  }

  private static updatePhysics() {
    for (const node of nodes) if (node.active) node.physics?.update();
  }

  private static updateNodes() {
    for (const node of nodes) if (node.active) node.scriptInstance?.update?.();
  }

  private static render() {
    if (!VirginEngine.running) return;

    VirginEngine.clearCtx();

    if (performanceInfo) {
      Timer.renderTimer.measure({
        Nodes: VirginEngine.renderNodes,
        Sprite: VirginEngine.renderSprite,
        Text: VirginEngine.renderText,
      });
      Timer.renderPerformanceInfo();
      Log.framesTemp++;
    } else {
      VirginEngine.renderNodes();
      VirginEngine.renderSprite();
      VirginEngine.renderText();
    }

    // recall render
    VirginEngine.renderFrameId = requestAnimationFrame(VirginEngine.render);
  }

  private static clearCtx() {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  private static renderSprite() {
    for (const node of nodes) if (node.active && node.visible) node.sprite?.render();
  }

  private static renderText() {
    for (const node of nodes) if (node.active && node.visible) node.text?.render();
  }

  private static renderNodes() {
    for (const node of nodes) if (node.active && node.visible) node.scriptInstance?.render?.();
  }

  // API
  public static updateDelta: number = 1 / 60;

  // API time
  // static readonly renderDelta: number = 1 / 60; TODO make actual value here
  static get timeScale() {
    return VirginEngine.vtimeScale;
  }

  static set timeScale(scale: number) {
    VirginEngine.vtimeScale = scale;
    VirginEngine.updateDelta = 1 / (60 * VirginEngine.vtimeScale);
    const ms = 1000 * VirginEngine.updateDelta;
    VirginEngine.msdiv = 1 / ms;
    VirginEngine.lastTime = performance.now();
  }

  // API full screen
  static get fullScreen(): boolean {
    return !!document.fullscreenElement;
  }

  static async setFullScreen(show: boolean) {
    show ? document.documentElement.requestFullscreen() : document.exitFullscreen();
  }

  // API load scene
  static async loadScene(name: string): Promise<void> {
    VirginEngine.scene?.close();
    VirginEngine.scene = new Scene(name);
  }

  // API quit game
  static quit() {
    VirginEngine.running = false;
    cancelAnimationFrame(VirginEngine.renderFrameId);
    VirginEngine.scene.close();
  }
}
