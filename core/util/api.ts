import { type Vector2 } from "../values/consts";
import { Scene, type SceneProps } from "../classes/Scene";
import { VirginEngine } from "../classes/VirginEngine";

// time
export async function wait(ms: number): Promise<void> {
  await new Promise((r) => setTimeout(r, ms));
}

export function random(min: number, max: number): number {
  return max ? Math.random() * (max - min) + min : Math.random() * min;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(random(min, max));
}

export function lerp(a: Vector2, b: Vector2, t: number): Vector2 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

// low-level api that is for buildProject function only and increases performance
// TODO this allow engine to check in comptime is scene exists
export function __loadSceneLowLevel(scene: SceneProps) {
  Scene.current?.close();

  Scene.current = new Scene(scene);
  Scene.current.start();

  VirginEngine.timeScale = 1;
}
