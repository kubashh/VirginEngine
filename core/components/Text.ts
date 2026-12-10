import { Camera, ctx } from "../values/consts";
import { type Node } from "./Node";

const DEG_TO_RAD: number = Math.PI / 180;

export class Text {
  private node: Node;

  value: string;
  color: string;
  fontSize: number;
  textAlign: `left` | `center` | `right`;
  textBaseline: `bottom` | `middle` | `top`;

  constructor(props: TextProps, node: Node) {
    this.node = node;
    this.value = props.value;
    this.color = props.color;
    this.fontSize = props.fontSize;
    this.textAlign = props.textAlign;
    this.textBaseline = props.textBaseline;
  }

  render(): void {
    const x = ((this.node.rect?.x || 0) + 1) * Camera.xOffset + this.node.position.x;
    const y = ((this.node.rect?.y || 0) + 1) * Camera.yOffset - this.node.position.y; // because of canvas rendering y is -y
    const font = `serif`;

    ctx.save();
    ctx.fillStyle = this.color;
    ctx.font = `${this.fontSize}px ${font}`;

    ctx.textAlign = this.textAlign;
    ctx.textBaseline = this.textBaseline;

    if (this.node.rotation) {
      ctx.translate(x, y);
      ctx.rotate(this.node.rotation * DEG_TO_RAD);
      ctx.fillText(this.value, 0, 0);
    } else {
      ctx.fillText(this.value, x, y);
    }
    ctx.restore();
  }

  getProps(): TextProps {
    return {
      value: this.value,
      color: this.color,
      fontSize: this.fontSize,
      textAlign: this.textAlign,
      textBaseline: this.textBaseline,
    };
  }
}

export type TextProps = {
  value: string;
  color: string;
  fontSize: number;
  textAlign: `left` | `center` | `right`;
  textBaseline: `bottom` | `middle` | `top`;
};
