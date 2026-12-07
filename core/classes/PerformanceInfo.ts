import {
  activeNodes,
  Camera,
  ctx,
  Log,
  nodes,
  performanceInfo,
  visibleNodes,
  type TObj,
} from "../values/consts";

export class PerformanceInfo {
  // @ts-ignore
  static renderTimer: PerformanceInfo = performanceInfo && new PerformanceInfo([`Nodes`, `Sprite`, `Text`]);
  // @ts-ignore
  static updateTimer: PerformanceInfo = performanceInfo && new PerformanceInfo([`Nodes`, `Physics`]);

  static renderPerformanceInfo() {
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
      ctx.fillRect(0, 0, 148 * 2, 6 + 18 * 2 + fontSize + 6);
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

      ctx.textAlign = `left`;

      for (const text of PerformanceInfo.updateTimer.allFormatted) {
        ctx.fillText(text, props.x, props.y);
        props.y += 18;
      }

      props.x = 148;
      props.y = 6;

      for (const text of PerformanceInfo.renderTimer.allFormatted) {
        ctx.fillText(text, props.x, props.y);
        props.y += 18;
      }
      ctx.restore();
    } catch {
      return; // ignore drawText error in devepopment mode when project refresh (~30%)
    }
  }

  private timers: TObj<number>;
  private allFormatted: string[] = [];

  private constructor(labels: string[]) {
    this.timers = labels.reduce((prev, label) => ({ ...prev, [label]: 0 }), {});
    this.reset();
  }

  measure(obj: TObj<() => void>) {
    const timer = this.timers;

    for (const name in obj) {
      const start = performance.now();
      obj[name]();
      const end = performance.now();
      if (!this.timers[name]) this.timers[name] = 0;
      timer[name] += end - start;
    }
  }

  reset() {
    const obj = Object.entries(this.timers).reduce(
      (prev, [key, v]) => ({ ...prev, [key]: (prev[key] || 0) + v }),
      {} as TObj<number>,
    );

    const all = Object.values(obj).reduce((prev, v) => prev + v, 0);
    this.allFormatted = Object.entries(obj).map(
      ([key, value]) => `${key}: ${((value * 100) / all || 0).toFixed(2)}%`,
    );

    this.timers = {};
  }
}
