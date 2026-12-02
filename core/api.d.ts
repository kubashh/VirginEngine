// here are public core API (functions and classes)
// this file is mostly for documentation

type Vector2 = { x: number; y: number };

// API function

export function wait(ms: number): Promise<void>;

export function random(min: number, max: number): number;

export function randomInt(min: number, max: number): number;

export function lerp(a: Vector2, b: Vector2, t: number): Vector2;

// API static classes

export class VirginEngine {
  static scene: Scene;

  static run(): Promise<void>;

  static quit() {
    VirginEngine.running = false;
    cancelAnimationFrame(VirginEngine.renderFrameId);
    VirginEngine.scene.close();
  }

  static get timeScale(): number;
  static set timeScale(scale: number): number;

  static loadScene(name: string): Promise<void>;
}

export class Input {
  static isKeyPressed(key: string): boolean;

  static isKeyDown(key: string): boolean;

  static isKeyUp(key: string): boolean;

  static isMouseClicked(button: number): boolean;

  static isMouseDown(button: number): boolean;

  static isMouseUp(button: number): boolean;
}

// API components

export class Node {
  name: string;
  id: number;
  parent: Node;

  position: Vector2;
  rotation: number;
  scale: Vector2;
  rect?: Vector2;

  text?: Text;
  sprite?: Sprite;
  physics?: Physics;
  animation?: Animation;
  audio?: AudioVE;

  script?: {
    node: Node;
    start?: () => {};
    update?: () => {};
    render?: () => {};
  };
  scriptChild?: any; // temp object

  getChilds: () => Node[];
  clone: () => void;
  destroy: () => void;

  [key: string]: any; // Node
}
