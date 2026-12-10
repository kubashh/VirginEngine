import { Camera, ctx, nodes, type Vector2 } from "../values/consts";

// deep copy
export function deepCopy<T>(data: T): T {
  if (Array.isArray(data)) {
    return data.reduce((prev, val) => [...prev, deepCopy(val)], []);
  }

  if (typeof data === `object`) {
    const newObj: any = {};

    for (const key in data) {
      if ([`parent`, `node`].includes(key)) continue;
      newObj[key] = deepCopy(data[key]);
    }

    return newObj;
  }

  return data;
}

// remove from array
export function removeFromArray<T>(array: T[], value: T): void {
  const index = array.indexOf(value);
  if (index !== -1) array.splice(index, 1);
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
}: TdrawTextProps): void {
  ctx.save();

  ctx.fillStyle = color;

  x += (rect.x + 1) * Camera.xOffset;
  y += (rect.y + 1) * Camera.yOffset;

  Object.assign(ctx, rest);

  ctx.font = `${fontSize}px ${font}`;
  ctx.fillText(text, x, y, w);

  ctx.restore();
}

export function onresize(): void {
  ctx.canvas.width = window.innerWidth;
  ctx.canvas.height = window.innerHeight;
  Camera.xOffset = window.innerWidth * 0.5;
  Camera.yOffset = window.innerHeight * 0.5;

  // resize sprites staticDrawProps
  for (const node of nodes) node.sprite?.resize();
}

type TdrawTextProps = {
  text: string;
  color: string;
  x: number;
  y: number;
  w?: number;
  fontSize: number;
  font?: string;
  rect?: Vector2;
  textAlign?: `left` | `center` | `right` | string;
  textBaseline?: `bottom` | `middle` | `top` | string;
};
