import { development } from "../values/consts";

let canPlayAudio: boolean = false;
const playAudioQueue: Map<AudioVE, number> = new Map();

async function onMouseDown(): Promise<void> {
  canPlayAudio = true;
  const playQueueArr: [AudioVE, number][] = [...playAudioQueue];
  playAudioQueue.clear();

  await Promise.all(playQueueArr.map(([audio, currentTime]) => audio.play(currentTime)));

  window.removeEventListener(`mousedown`, onMouseDown);
}
window.addEventListener(`mousedown`, onMouseDown);

export class AudioVE {
  private audio: HTMLAudioElement;
  src: string;

  constructor(props: AudioProps) {
    this.src = props.src;
    this.audio = new Audio(this.src);
    this.audio.loop = props.loop;
  }

  async play(currentTime: number): Promise<void> {
    // in development peoples may use play without passing currentTime value
    if (development && typeof currentTime !== `number`)
      throw new Error(`To play audio pass number as first argument! In 90% cases 0`);

    if (!canPlayAudio) {
      playAudioQueue.set(this, currentTime);
      return;
    }

    this.audio.currentTime = currentTime;
    await this.audio.play();
  }

  pause(): void {
    playAudioQueue.delete(this);
    this.audio.pause();
  }

  set loop(loop: boolean) {
    this.audio.loop = loop;
  }

  get currentTime(): number {
    return this.audio.currentTime;
  }

  destroy(): void {
    this.pause();

    const src = this.audio.src;

    this.audio.removeAttribute(`src`);
    this.audio.load();

    if (src.startsWith(`blob:`)) {
      URL.revokeObjectURL(src);
    }
  }

  getProps(): AudioProps {
    return {
      src: this.src,
      loop: this.audio.loop,
    };
  }
}

export type AudioProps = { src: string; loop: boolean };
