import { Camera, ctx, images, type Vector2 } from "../values/consts";
import { type Node } from "./Node";

const divPI: number = Math.PI / 180;

export class Sprite {
  private node: Node;
  private staticDrawProps = { x: 0, y: 0 };
  private img: HTMLImageElement;

  path: string;
  private w: number = 0;
  private h: number = 0;

  constructor({ path }: SpriteProps, node: Node) {
    this.node = node;
    this.img = images[path];
    this.path = path;
    this.reload();
  }

  reload() {
    if (this.node.scale.x !== 1 && this.node.scale.y !== 1) {
      this.img = this.img.cloneNode() as HTMLImageElement;
      resizeImage(this.img, this.node.scale);
      this.img.onload = () => this.resize();
    } else this.resize();
  }

  resize() {
    this.staticDrawProps = {
      x: Camera.xOffset - this.img.width * 0.5,
      y: Camera.yOffset - this.img.height * 0.5,
    };

    this.w = this.img.width; // * this.node.scale.x;
    this.h = this.img.height; // * this.node.scale.x;
  }

  render() {
    const x = this.staticDrawProps.x - this.node.position.x;
    const y = this.staticDrawProps.y - this.node.position.y;
    if (
      0 < x + this.w &&
      x - this.w < 2 * Camera.xOffset &&
      0 < y + this.h &&
      y - this.h < 2 * Camera.yOffset
    ) {
      // this if/else boost pefromance up to x1.8 for non rotated sprites
      if (this.node.rotation === 0) {
        ctx.drawImage(this.img, x - (this.w >> 1), y - (this.h >> 1));
      } else {
        ctx.save();
        ctx.translate(x + (this.w >> 1), y + (this.h >> 1));
        ctx.rotate(this.node.rotation * Math.PI * divPI);

        ctx.drawImage(this.img, -(this.w >> 1), -(this.h >> 1), this.w, this.h);
        ctx.restore();
      }
    }
  }

  getProps() {
    return {
      path: this.path,
    };
  }
}

let resizeImageCtx = document.createElement(`canvas`).getContext(`2d`)!;
resizeImageCtx.canvas.style.display = `none`;
function resizeImage(image: HTMLImageElement, { x, y }: Vector2) {
  const newWidth = image.width * x;
  const newHeight = image.height * y;

  resizeImageCtx.canvas.width = newWidth;
  resizeImageCtx.canvas.height = newHeight;

  resizeImageCtx.drawImage(image, 0, 0, newWidth, newHeight);
  image.src = resizeImageCtx.canvas.toDataURL();
}

export type SpriteProps = { path: string };
