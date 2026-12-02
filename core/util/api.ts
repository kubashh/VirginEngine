import { type Vector2 } from "../values/consts";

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
