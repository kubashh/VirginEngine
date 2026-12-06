import { Sprite, type SpriteProps } from "./Sprite";
import { Text, type TextProps } from "./Text";
import { Collider, type ColliderProps } from "./Collider";
import { Physics, type PhysicsProps } from "./Physics";
import { Animation, type AnimationProps } from "./Animation";
import { AudioVE, type AudioProps } from "./AudioVE";
import { nodes, type Vector2 } from "../values/consts";
import { deepCopy, isChildKey } from "../util/basicFunctions";

const keywords: string[] = [`parent`, `position`, `rotation`, `scale`, `scriptChild`];

let nodeCounter: number = 0;

// creating scene node. temp solution
export function createRootNode(props: NodeProps, name: string) {
  const node: Node = new Node();
  node.name = name;
  node.parent = props.parent;
  node.active = props.active;
  node.visible = props.visible;

  if (props.transform) {
    node.transform.p = new GSXY(props.transform.position);
    node.rotation = props.transform.rotation;
    node.transform.s = new GSXY(props.transform.scale);
  }

  for (const key in props) {
    if (isChildKey(key)) Node.create({ ...props[key], parent: node }, key);
  }

  node.id = nodeCounter++;

  return node;
}

export class Node implements TNode {
  static create(props: NodeProps, name?: string): Node {
    const node: Node = new Node();
    node.name = name || ``;
    node.parent = props.parent;
    if (props.parent) node.parent[node.name] = node;
    nodes.push(node);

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
        Node.create({ ...props.children[key], parent: node }, key);
      }
    // temp solution
    for (const key in props) {
      if (isChildKey(key)) Node.create({ ...props[key], parent: node }, key);
    }

    node.id = nodeCounter++;

    return node;
  }

  name!: string;
  id!: number;
  parent!: TNode;
  active: boolean = true;
  visible: boolean = true;
  private vzIndex: number = 0;

  transform = {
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

  get zIndex(): number {
    return this.vzIndex;
  }

  set zIndex(value: number) {
    if (this.vzIndex === value) return;

    this.vzIndex = value;
    nodes.toSorted((a, b) => a.zIndex - b.zIndex);
  }

  get position(): Vector2 {
    return this.transform.p;
  }
  set position({ x, y }) {
    for (const child of this.getChildren()) {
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

    for (const child of this.getChildren()) {
      child.rotation = child.rotation - this.rotation + z;
    }

    this.transform.rz = z;
  }

  get scale(): Vector2 {
    return this.transform.s;
  }
  set scale({ x, y }) {
    for (const child of this.getChildren()) {
      child.scale.x = (child.scale.x / this.scale.x) * x;
      child.scale.y = (child.scale.y / this.scale.y) * y;
    }

    this.transform.s.x = x;
    this.transform.s.y = y;

    this.sprite?.reload();
  }

  setActive(active: boolean) {
    if (this.active !== active) {
      if (active) this.scriptInstance?.onActivate?.();
      else this.scriptInstance?.onDeactivate?.();
    }
    this.active = active;
  }
  setVisible(visible: boolean) {
    this.visible = visible;
  }

  getChildren(): Node[] {
    return Object.keys(this).reduce(
      (prev, key) => (isChildKey(key) ? [...prev, (this as TNode)[key]] : prev),
      [] as Node[],
    );
  }

  clone(parent = this.parent, name?: string): TNode {
    const newProps: NodeProps = {
      // @ts-ignore
      parent: null,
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

    const newNode = Node.create(Object.assign(props, { parent, script: this.script }), name || this.name);
    newNode.scriptInstance?.start?.();

    return newNode;
  }

  destroy() {
    for (const child of this.getChildren()) child.destroy();

    this.scriptInstance?.onDestroy?.();
    this.active = false;

    const { parent, name } = this;

    for (const key in this) delete this[key];
    nodes.splice(nodes.indexOf(this), 1);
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

  script?: TScriptChild;
  scriptInstance?: any; // temp object

  setActive(active: boolean): void;
  setVisible(visible: boolean): void;
  getChildren: () => TNode[];
  clone: (parent?: Node, name?: string) => TNode;
  destroy: () => void;

  [key: string]: any; // TNode
};

type NodeProps = {
  rect?: Vector2;
  parent: TNode;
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
