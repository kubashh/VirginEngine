import { type Node } from "../components/Node";
import { VirginEngine } from "./VirginEngine";

const timers: Set<TimerInstance> = new Set();

export class Timer {
  public static create(
    cb: () => void,
    seconds: number,
    repeating: boolean = false,
    owner?: Node,
  ): TimerInstance {
    if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`Invalid timer duration`);

    const timer: TimerInstance = {
      cb,
      // @ts-ignore
      destroy: null,
      seconds,
      remaining: seconds,
      repeating,
      owner,
    };

    timer.destroy = () => timers.delete(timer);

    timers.add(timer);
    return timer;
  }
}

export function updateTimers(): void {
  for (const timer of [...timers]) {
    if (!timers.has(timer)) continue;

    if (timer.owner?.destroyed) {
      timers.delete(timer);
      continue;
    }

    timer.remaining -= VirginEngine.updateDelta;

    if (timer.remaining > 0) continue;

    if (timer.repeating) timer.remaining += timer.seconds;
    else timers.delete(timer);

    timer.cb();
  }
}

export function clearTimers(): void {
  timers.clear();
}

type TimerInstance = {
  seconds: number;
  remaining: number;
  repeating: boolean;
  owner?: Node;
  cb: () => void;
  destroy: () => void;
};
