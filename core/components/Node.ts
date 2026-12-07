import { Sprite, type SpriteProps } from "./Sprite";
import { Text, type TextProps } from "./Text";
import { Collider, type ColliderProps } from "./Collider";
import { Physics, type PhysicsProps } from "./Physics";
import { Animation, type AnimationProps } from "./Animation";
import { AudioVE, type AudioProps } from "./AudioVE";
import { development, nodes, activeNodes, type Vector2, visibleNodes } from "../values/consts";
import { deepCopy, isChildKey } from "../util/basicFunctions";
import { Scene } from "../classes/Scene";

const keywords: string[] = [`parent`, `position`, `rotation`, `scale`, `scriptChild`];

let nodeCounter: number = 0;

export class Node implements TNode {
  static create(props: NodeProps, parent?: Node, name?: string): Node {
    if (development && !Scene.current && !parent)
      throw new Error(
        `Creating/clonning Node in scene creation time requires parent argument! Simply pass 'this.node' as second argument`,
      );

    const node: Node = new Node();
    node.name = name ?? ``;
    node.id = nodeCounter++;
    node.parent = parent ?? Scene.current.root;
    node.parent.children?.push(node); // optional chaining for scene creation
    if (node.parent) node.parent[node.name] = node; // this is legacy way of getting children
    nodes.push(node);
    if (node.active) {
      activeNodes.push(node);
      if (node.visible) visibleNodes.push(node);
    }

    if (props.transform) {
      node.transform.p = new GSXY(props.transform.position);
      node.rotation = props.transform.rotation;
      node.transform.s = new GSXY(props.transform.scale);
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

    // future solution
    if (props.children)
      for (const key in props.children) {
        Node.create(props.children[key], node, key);
      }
    // temp solution
    for (const key in props) {
      if (isChildKey(key)) {
        Node.create(props[key], node, key);
      }
    }

    return node;
  }

  name!: string;
  id!: number;
  parent!: TNode;
  active: boolean = true;
  visible: boolean = true;
  private vzIndex: number = 0;

  private transform = {
    p: {} as Vector2,
    rz: 0,
    s: {} as Vector2,
  };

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

  get zIndex(): number {
    return this.vzIndex;
  }

  set zIndex(value: number) {
    if (this.vzIndex === value) return;

    this.vzIndex = value;
    visibleNodes.toSorted((a, b) => a.zIndex - b.zIndex);
  }

  get position(): Vector2 {
    return this.transform.p;
  }
  set position({ x, y }) {
    for (const child of this.children) {
      child.position.x += -this.position.x + x;
      child.position.y += -this.position.y + y;
    }

    this.transform.p.x = x;
    this.transform.p.y = y;
  }

  get rotation(): number {
    return this.transform.rz;
  }
  set rotation(z: number) {
    z %= 360;
    if (z < 0) z += 360;

    for (const child of this.children) {
      child.rotation = child.rotation - this.rotation + z;
    }

    this.transform.rz = z;
  }

  get scale(): Vector2 {
    return this.transform.s;
  }
  set scale({ x, y }) {
    for (const child of this.children) {
      child.scale.x = (child.scale.x / this.scale.x) * x;
      child.scale.y = (child.scale.y / this.scale.y) * y;
    }

    this.transform.s.x = x;
    this.transform.s.y = y;

    this.sprite?.reload();
  }

  setActive(active: boolean) {
    if (this.active !== active) {
      if (active) {
        this.scriptInstance?.onActivate?.();
        activeNodes.push(this);
        if (this.visible && !visibleNodes.includes(this)) {
          visibleNodes.push(this);
          visibleNodes.toSorted((a, b) => a.zIndex - b.zIndex);
        }
      } else {
        this.scriptInstance?.onDeactivate?.();
        activeNodes.splice(activeNodes.indexOf(this), 1); // it need to be in activeNodes
        const index = visibleNodes.indexOf(this);
        if (index >= 0) visibleNodes.splice(visibleNodes.indexOf(this), 1); // check needed
      }
      this.active = active;
    }
  }
  setVisible(visible: boolean) {
    if (this.visible !== visible) {
      if (visible) {
        if (this.active && !visibleNodes.includes(this)) {
          visibleNodes.push(this);
          visibleNodes.toSorted((a, b) => a.zIndex - b.zIndex);
        }
      } else {
        const index = visibleNodes.indexOf(this);
        if (index >= 0) visibleNodes.splice(visibleNodes.indexOf(this), 1); // check needed
      }
      this.visible = visible;
    }
  }

  getChildByClass<T extends Node>(childClass: abstract new (...args: any[]) => T): T | null {
    for (const child of this.children) {
      if (child.scriptInstance instanceof childClass) return child.scriptInstance as T;
    }
    return null;
  }

  getChildrenByClass<T extends Node>(childClass: abstract new (...args: any[]) => T): T[] {
    const arr: T[] = [];

    for (const child of this.children) {
      if (child.scriptInstance instanceof childClass) arr.push(child.scriptInstance);
    }

    return arr;
  }

  clone(parent?: Node, name?: string): TNode {
    const newProps: NodeProps = {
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
      rect: this.rect,
      sprite: this.sprite?.getProps(),
      text: this.text?.getProps(),
    };

    for (const key in this) {
      if (!(key in newProps) && !keywords.includes(key)) newProps[key] = this[key];
    }

    const props: NodeProps = deepCopy(newProps);

    const newNode = Node.create(
      Object.assign(props, { script: this.script }),
      parent ?? (this.parent as Node),
      name ?? this.name,
    );

    newNode.scriptInstance?.start?.(); // this is needed

    return newNode;
  }

  destroy() {
    for (const child of this.children) child.destroy();

    this.scriptInstance?.onDestroy?.();
    this.children.length = 0;
    this.active = false;

    const { parent, name } = this;

    for (const key in this) delete this[key];
    nodes.splice(nodes.indexOf(this), 1);
    const activeIndex = activeNodes.indexOf(this);
    if (activeIndex >= 0) activeNodes.splice(activeIndex, 1);
    const visibleIndex = visibleNodes.indexOf(this);
    if (visibleIndex >= 0) visibleNodes.splice(visibleIndex, 1);
    delete parent[name];
  }
}

class GSXY {
  private vx;
  private vy;

  constructor(props: Vector2) {
    this.vx = props.x;
    this.vy = props.y;
  }

  get x(): number {
    return this.vx;
  }
  set x(v: number) {
    this.vx = v;
  }

  get y(): number {
    return this.vy;
  }
  set y(v: number) {
    this.vy = v;
  }
}

type TNode = {
  name: string;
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

  [key: string]: any; // TNode
};

type NodeProps = {
  rect?: Vector2;
  active: boolean;
  visible: boolean;
  zIndex: number;
  transform?: TransformProps;

  text?: TextProps;
  sprite?: SpriteProps;
  physics?: PhysicsProps;
  audio?: AudioProps;

  collider?: ColliderProps;
  animation?: AnimationProps;

  script?: any;

  children?: NodeProps[]; // future

  [key: string]: any; // NodeProps
};

type TransformProps = {
  position: Vector2;
  rotation: number;
  scale: Vector2;
};

type TScriptChild = {
  node: TNode;
  start?: () => {};
  update?: () => {};
  render?: () => {};

  onActivate?: () => {};
  onDeactivate?: () => {};
  onDestroy?: () => {};
};
