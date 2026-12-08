import { type Sprite } from "./Sprite";

export class Animation {
  private currentFrame: number = 0;
  frames: Sprite[];
  fps: number;
  loop: boolean;

  constructor(props: AnimationProps) {
    this.frames = props.frames;
    this.fps = props.fps;
    this.loop = props.loop;
  }

  render() {
    this.frames[this.currentFrame].render();

    this.currentFrame++;
    if (this.currentFrame >= this.frames.length) this.currentFrame = 0;
  }

  start() {
    this.currentFrame = 0;
  }

  stop() {}

  getProps(): AnimationProps {
    return {
      frames: [...this.frames],
      fps: this.fps,
      loop: this.loop,
    };
  }
}

export type AnimationProps = {
  frames: Sprite[];
  fps: number;
  loop: boolean;
};
