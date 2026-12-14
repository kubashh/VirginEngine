import { Sprite, type SpriteProps } from "./Sprite";
import { Text, type TextProps } from "./Text";
import { Collider, type ColliderProps } from "./Collider";
import { Physics, type PhysicsProps } from "./Physics";
import { Animation, type AnimationProps } from "./Animation";
import { AudioVE, type AudioProps } from "./AudioVE";
import { development, nodes, activeNodes, type Vector2, visibleNodes } from "../values/consts";
import { removeFromArray } from "../util/basicFunctions";
import { creatingScene, Scene } from "../classes/Scene";

let nodeCounter: number = 0;

export let renderOrderDirty: boolean = false;

export function renderOrderDirtyTrue(): void {
  renderOrderDirty = true;
}

export function updateRenderOrder(): void {
  if (!renderOrderDirty) return;

  visibleNodes.sort((a, b) => a.zIndex - b.zIndex);
  renderOrderDirty = false;
}

export class Node implements TNode {
  static create(props: NodeProps, parent?: Node): Node {
    if (development && parent?.destroyed) throw new Error(`Cannot create a node under a destroyed parent.`);
    if (development) {
      if (!Scene.current && !parent)
        throw new Error(
          `Creating/clonning Node in scene creation time requires parent argument! Simply pass 'this.node' as second argument`,
        );
      // other devtime validations
    }

    const node: Node = new Node();
    node.name = props.name;
    node.id = nodeCounter++;
    node.setActive(props.active ?? true);
    node.setVisible(props.visible ?? true);
    node.zIndex = props.zIndex ?? 0;
    // @ts-ignore this is checked in function start
    node.parent = parent ?? Scene.current.root;
    node.parent.children?.push(node); // optional chaining for scene creation
    nodes.push(node);

    if (props.transform) {
      node.vpositionX = props.transform.position.x;
      node.position = props.transform.position;
      node.rotation = props.transform.rotation;
      node.scale = props.transform.scale;
    }

    if (props.rect) node.rect = props.rect;
    if (props.text) node.text = new Text(props.text, node);
    if (props.sprite) node.sprite = new Sprite(props.sprite, node);
    if (props.physics) node.physics = new Physics(props.physics, node);

    if (props.collider) node.collider = new Collider();
    if (props.animation) node.animation = new Animation(props.animation);
    if (props.audio) node.audio = new AudioVE(props.audio);

    if (props.script) {
      node.script = props.script;
      node.scriptInstance = new props.script();
      node.scriptInstance!.node = node;
    }

    for (const child of props.children ?? []) {
      Node.create(child, node);
    }

    node.started = false; // this is needed. node.started is set to true and I don't know why
    node.tryStart();

    return node;
  }

  private started = false;
  destroyed: boolean = false;

  name!: string;
  id!: number;
  parent!: Node;
  private vActive: boolean = false; // false to trigger change
  private vVisible: boolean = false;
  private vzIndex: number = 0;

  private vpositionX: number = 0;
  private vpositionY: number = 0;
  private vrotation: number = 0;
  private vscaleX: number = 1;
  private vscaleY: number = 1;

  rect?: Vector2;

  text?: Text;
  sprite?: Sprite;
  physics?: Physics;

  collider?: Collider;
  animation?: Animation;
  audio?: AudioVE;

  script?: any;
  scriptInstance?: TScriptChild; // temp solution

  children: Node[] = [];

  get active(): boolean {
    return this.vActive;
  }

  get visible(): boolean {
    return this.vVisible;
  }

  get zIndex(): number {
    return this.vzIndex;
  }

  set zIndex(value: number) {
    if (this.vzIndex === value) return;

    this.vzIndex = value;
    renderOrderDirty = true;
  }

  get position(): Readonly<Vector2> {
    return {
      x: this.vpositionX,
      y: this.vpositionY,
    };
  }
  set position({ x, y }) {
    const dx = x - this.position.x;
    const dy = y - this.position.y;

    this.vpositionX = x;
    this.vpositionY = y;

    for (const child of this.children) {
      child.position = {
        x: child.position.x + dx,
        y: child.position.y + dy,
      };
    }
  }

  get rotation(): number {
    return this.vrotation;
  }
  set rotation(value: number) {
    const rotation = ((value % 360) + 360) % 360;
    const delta = rotation - this.rotation;

    if (!delta) return;

    const rad = (delta * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const px = this.position.x;
    const py = this.position.y;

    this.vrotation = rotation;

    for (const child of this.children) {
      const dx = child.position.x - px;
      const dy = child.position.y - py;

      child.position = {
        x: px + dx * cos - dy * sin,
        y: py + dx * sin + dy * cos,
      };

      child.rotation += delta;
    }
  }

  get scale(): Readonly<Vector2> {
    return {
      x: this.vscaleX,
      y: this.vscaleY,
    };
  }
  set scale({ x, y }) {
    if (development && (!Number.isFinite(x) || !Number.isFinite(y) || x <= 0 || y <= 0)) {
      throw new Error(`Invalid node scale`);
    }

    const sx = x / this.scale.x;
    const sy = y / this.scale.y;

    this.vscaleX = x;
    this.vscaleY = y;

    for (const child of this.children) {
      child.position = {
        x: this.vpositionX + (child.position.x - this.vpositionX) * sx,
        y: this.vpositionY + (child.position.y - this.vpositionY) * sy,
      };

      child.scale = {
        x: child.scale.x * sx,
        y: child.scale.y * sy,
      };
    }

    this.sprite?.reload();
  }

  tryStart(): void {
    if (this.started || this.destroyed || !this.active || creatingScene) return;

    this.started = true;
    this.scriptInstance?.start?.();
  }

  setActive(active: boolean): void {
    if (this.destroyed || this.active === active) return;

    this.vActive = active;
    if (active) {
      activeNodes.push(this);
      if (this.visible && !visibleNodes.includes(this)) {
        visibleNodes.push(this);
        renderOrderDirty = true;
      }
      this.tryStart();
      this.scriptInstance?.onActivate?.();
    } else {
      removeFromArray(activeNodes, this);
      removeFromArray(visibleNodes, this);

      this.scriptInstance?.onDeactivate?.();
    }
  }
  setVisible(visible: boolean): void {
    if (this.destroyed || this.vVisible === visible) return;
    if (visible) {
      if (this.active && !visibleNodes.includes(this)) {
        visibleNodes.push(this);
        renderOrderDirty = true;
      }
    } else {
      removeFromArray(visibleNodes, this);
    }
    this.vVisible = visible;
  }

  getChildByClass<T>(childClass: abstract new (...args: any[]) => T): T | null {
    for (const child of this.children) {
      if (child.scriptInstance instanceof childClass) return child.scriptInstance as T;
    }
    return null;
  }

  getChildrenByClass<T>(childClass: abstract new (...args: any[]) => T): T[] {
    const arr: T[] = [];

    for (const child of this.children) {
      if (child.scriptInstance instanceof childClass) arr.push(child.scriptInstance);
    }

    return arr;
  }

  clone(parent?: Node): Node {
    if (development && parent?.destroyed) throw new Error(`Cannot create a node under a destroyed parent.`);
    if (development && this.destroyed) throw new Error(`Cannot clone a destroyed node.`);

    return Node.create(this.getProps(), parent ?? this.parent);
  }

  private getProps(): NodeProps {
    return {
      name: this.name,
      active: this.active,
      visible: this.visible,
      zIndex: this.zIndex,

      transform: {
        position: {
          x: this.position.x,
          y: this.position.y,
        },
        rotation: this.rotation,
        scale: {
          x: this.scale.x,
          y: this.scale.y,
        },
      },

      rect: this.rect ? { ...this.rect } : undefined,
      sprite: this.sprite?.getProps(),
      text: this.text?.getProps(),
      audio: this.audio?.getProps(),
      physics: this.physics ? { gravity: this.physics.gravity } : undefined,
      animation: this.animation?.getProps(),
      collider: this.collider ? {} : undefined,

      script: this.script,
      children: this.children.map((child) => child.getProps()),
    };
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;

    this.vActive = false;
    this.vVisible = false;

    removeFromArray(nodes, this);
    removeFromArray(activeNodes, this);
    removeFromArray(visibleNodes, this);

    if (this.parent?.children) {
      removeFromArray(this.parent.children, this);
    }

    try {
      while (this.children.length) {
        this.children.at(-1)!.destroy();
      }

      this.scriptInstance?.onDestroy?.();
    } finally {
      this.audio?.destroy();
    }
  }
}

type TNode = {
  name?: string;
  id: number;
  parent: TNode;
  active: boolean;
  visible: boolean;

  position: Vector2;
  rotation: number;
  scale: Vector2;
  rect?: Vector2;

  text?: Text;
  sprite?: Sprite;
  physics?: Physics;
  animation?: Animation;
  audio?: AudioVE;

  script?: abstract new () => TScriptChild;
  scriptInstance?: TScriptChild; // temp object

  children: Node[];

  setActive(active: boolean): void;
  setVisible(visible: boolean): void;
  clone: (parent?: Node, name?: string) => TNode;
  destroy: () => void;
};

type NodeProps = {
  name: string;
  active: boolean;
  visible: boolean;
  zIndex: number;
  transform: TransformProps;

  rect?: Vector2;
  text?: TextProps;
  sprite?: SpriteProps;
  physics?: PhysicsProps;
  audio?: AudioProps;

  collider?: ColliderProps;
  animation?: AnimationProps;

  script?: any;

  children?: NodeProps[];
};

type TransformProps = {
  position: Vector2;
  rotation: number;
  scale: Vector2;
};

type TScriptChild = {
  node: Node;
  start?: () => {};
  update?: () => {};
  render?: () => {};

  onActivate?: () => {};
  onDeactivate?: () => {};
  onDestroy?: () => {};
};
