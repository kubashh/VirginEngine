import { ctx } from "../values/consts";

// Enbeded API is used for low-level (in JS sense)
export class Enbeded {
  // when using Enbeded.ctx is important to save() and restore() it settings before engine render
  public static ctx: CanvasRenderingContext2D = ctx;
}
