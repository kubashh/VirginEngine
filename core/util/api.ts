// time
export async function wait(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

export function random(min: number, max: number) {
  return max ? Math.random() * (max - min) + min : Math.random() * min;
}

export function randomInt(min: number, max: number) {
  return Math.floor(random(min, max));
}

export function lerp(a: { x: number; y: number }, b: { x: number; y: number }, t: number) {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}
