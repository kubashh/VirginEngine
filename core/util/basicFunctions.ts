import { Camera, ctx, nodes } from "../values/consts";

// is child
export function isChildKey(text: string) {
  return text[0].toUpperCase() === text[0];
}

// deep copy
export function deepCopy<T>(data: T): T {
  if (Array.isArray(data)) {
    return data.reduce((prev, val) => [...prev, deepCopy(val)], []);
  }

  if (typeof data === `object`) {
    const newObj: any = {};

    for (const key in data) {
      if ([`parent`, `toUpdate`, `toRender`, `node`].includes(key)) continue;
      newObj[key] = deepCopy(data[key]);
    }

    return newObj;
  }

  return data;
}

// draw on canvas
export function drawText({
  text,
  color,
  x,
  y,
  w,
  fontSize,
  rect = { x: 0, y: 0 },
  font = `serif`,
  ...rest
}: TdrawTextProps) {
  ctx.save();

  ctx.fillStyle = color;

  x += (rect.x + 1) * Camera.xOffset;
  y += (rect.y + 1) * Camera.yOffset;

  Object.assign(ctx, rest);

  ctx.font = `${fontSize}px ${font}`;
  ctx.fillText(text, x, y, w);

  ctx.restore();
}

export function onresize() {
  ctx.canvas.width = window.innerWidth;
  ctx.canvas.height = window.innerHeight;
  Camera.xOffset = window.innerWidth * 0.5;
  Camera.yOffset = window.innerHeight * 0.5;

  // resize sprites staticDrawProps
  for (const node of nodes) node.sprite?.resize();
}

export function clearObject(obj: any) {
  for (const key in obj) {
    delete obj[key];
  }
}

type TdrawTextProps = {
  text: string;
  color: string;
  x: number;
  y: number;
  w?: number;
  fontSize: number;
  font?: string;
  rect?: { x: number; y: number };
  textAlign?: `left` | `center` | `right` | string;
  textBaseline?: `bottom` | `middle` | `top` | string;
};
