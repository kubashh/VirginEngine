import { activeNodes, Camera, ctx, Log, nodes, visibleNodes } from "../values/consts";

export class PerformanceInfo {
  static renderPerformanceInfo(): void {
    const props = {
      x: 6,
      y: 6,
      rect: { x: -1, y: -1 },
    };

    try {
      const fontSize: number = 16;

      ctx.save();

      // draw backgnoud
      ctx.fillStyle = `#000c`;
      ctx.fillRect(ctx.canvas.width - 400, 0, 400, 6 + fontSize + 6);

      // render text
      ctx.fillStyle = `white`;
      ctx.textAlign = `right`;
      ctx.textBaseline = `top`;
      ctx.font = `${fontSize}px serif`;

      ctx.fillText(
        `${nodes.length}nd, ${activeNodes.length}und, ${visibleNodes.length}rnd, ${Log.updates}ups, ${Log.frames}fps`,
        Camera.xOffset * 2 - 6,
        props.y,
      );

      ctx.restore();
    } catch {
      return; // ignore drawText error in devepopment mode when project refresh (~30%)
    }
  }
}
