import { Camera, ctx, images } from "../values/consts";
import { type Node } from "./Node";

const DEG_TO_RAD: number = Math.PI / 180;

export class Sprite {
  private node: Node;
  private img!: HTMLImageElement;

  private xOffset = 0;
  private yOffset = 0;

  private w = 0;
  private h = 0;
  private scaled = false;

  path: string;

  constructor({ path }: SpriteProps, node: Node) {
    this.node = node;
    this.path = path;

    this.reload();
  }

  reload(): void {
    this.img = images[this.path];
    this.resize();
  }

  resize(): void {
    const { x, y } = this.node.scale;

    this.w = this.img.width * x;
    this.h = this.img.height * y;

    this.scaled = x !== 1 || y !== 1;

    this.xOffset = Camera.xOffset - this.w * 0.5;
    this.yOffset = Camera.yOffset - this.h * 0.5;
  }

  render(): void {
    const w = this.w;
    const h = this.h;

    if (w <= 0 || h <= 0) return;

    const x = this.xOffset + this.node.position.x;
    const y = this.yOffset - this.node.position.y; // because of canvas rendering y is

    const rotation = this.node.rotation;

    // fast path: no rotation.
    if (!rotation) {
      if (x + w <= 0 || y + h <= 0 || x >= ctx.canvas.width || y >= ctx.canvas.height) return;

      if (this.scaled) {
        ctx.drawImage(this.img, x, y, w, h);
      } else {
        ctx.drawImage(this.img, x, y);
      }

      return;
    }

    // conservative culling for rotated sprites.
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const radius = Math.hypot(w, h) * 0.5;

    if (
      cx + radius <= 0 ||
      cy + radius <= 0 ||
      cx - radius >= ctx.canvas.width ||
      cy - radius >= ctx.canvas.height
    )
      return;

    ctx.save();

    ctx.translate(cx, cy);
    ctx.rotate(rotation * DEG_TO_RAD);

    ctx.drawImage(this.img, -w * 0.5, -h * 0.5, w, h);

    ctx.restore();
  }

  getProps(): SpriteProps {
    return {
      path: this.path,
    };
  }
}

export type SpriteProps = {
  path: string;
};
