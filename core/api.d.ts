// here are public core API (functions and classes)
// this file is mostly for documentation

type Vector2 = { x: number; y: number };

// API comptime

export function file(path: string): TFile; // this is comptime function for getting file like prefab from files (e.g. `file("Assets.Prefab1")`)

// API function

export function wait(ms: number): Promise<void>;

export function random(min: number, max: number): number;
export function randomInt(min: number, max: number): number;

export function lerp(a: Vector2, b: Vector2, t: number): Vector2;

// API static classes

export class VirginEngine {
  static readonly updateDelta: number;
  // TODO static renderDelta: number;
  static timeScale: number;
  static fullScreen: boolean;
  static setFullScreen(fullScreen: boolean): Promise<void>;
  static loadScene(name: string): Promise<void>;
  static quit(): void;
}

export class Input {
  static mousePosition: Vector2;

  static isKeyPressed(key: string): boolean;
  static isKeyDown(key: string): boolean;
  static isKeyUp(key: string): boolean;

  static isMousePressed(button: number): boolean;
  static isMouseDown(button: number): boolean;
  static isMouseUp(button: number): boolean;
}

export class Timer {
  static create(cb: () => void, seconds: number, repeating: boolean, owner?: Node): TimerInstance;
}

type TimerInstance = {
  destroy: () => void;
};

export class Enbeded {
  static ctx: CanvasRenderingContext2D;
}

// API components

export class Node {
  static create: (props: NodeProps, parent?: Node) => Node;

  name: string;
  id: number;
  parent: Node;
  readonly active: boolean;
  readonly visible: boolean;
  zIndex: number;

  position: Readonly<Vector2>;
  rotation: number;
  scale: Readonly<Vector2>;

  rect?: Vector2;
  text?: Text;
  sprite?: Sprite;
  physics?: Physics;
  animation?: Animation;
  audio?: AudioVE;

  script?: abstract new () => TScriptChild; // script reference
  scriptInstance?: TScriptChild; // temp object

  children: Node[];

  setActive: (active: boolean) => void;
  setVisible: (visible: boolean) => void;
  getChildByClass: <T>(childClass: abstract new (...args: any[]) => T) => T | null;
  getChildrenByClass: <T>(childClass: abstract new (...args: any[]) => T) => T[];
  clone: (parent?: Node) => Node;
  destroy: () => void;
}

type ScriptInstance = {
  node: Node;
  start?: () => {};
  update?: () => {};
  render?: () => {};

  onActivate?: () => {};
  onDeactivate?: () => {};
  onDestroy?: () => {};
};

type NodeProps = {
  name: string;
  parent: Node;
  active: boolean;
  visible: boolean;
  zIndex: number;
  transform: {
    position: Vector2;
    rotation: number;
    scale: Vector2;
  };

  rect?: Vector2;
  text?: {
    value: string;
    color: string;
    fontSize: number;
    textAlign: `left` | `center` | `right`;
    textBaseline: `bottom` | `middle` | `top`;
  };
  sprite?: { path: string };
  physics?: { gravity: boolean };
  audio?: { path: string; loop?: boolean };

  collider?: {};
  animation?: {
    position: Vector2;
    rotation: number;
    scale: Vector2;
  };

  script?: any; // ScriptInstance // before compilation it will be just text

  children?: NodeProps[];
};
