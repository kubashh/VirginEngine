import { Sprite, type SpriteProps } from "./Sprite";
import { Text, type TextProps } from "./Text";
import { Collider, type ColliderProps } from "./Collider";
import { Physics, type PhysicsProps } from "./Physics";
import { Animation, type AnimationProps } from "./Animation";
import { AudioVE, type AudioProps } from "./AudioVE";
import { nodes, type TObj, type Vector2 } from "../values/consts";
import { deepCopy, isChildKey } from "../util/basicFunctions";

const keywords: string[] = [`parent`, `position`, `rotation`, `scale`, `scriptChild`];

let nodeCounter: number = 0;

// creating scene node. temp solution
export function createRootNode(props: NodeProps, name: string) {
  const node: Node = new Node();
  node.name = name;
  node.parent = props.parent;

  if (props.transform) {
    node.transform.p = new GSXY(props.transform.position);
    node.rotation = props.transform.rotation;
    node.transform.s = new GSXY(props.transform.scale);
  }

  for (const key in props) {
    if (isChildKey(key)) createNode({ ...props[key], parent: node }, key);
  }

  node.id = nodeCounter++;

  return node;
}

export function createNode(props: NodeProps, name: string) {
  const node: Node = new Node();
  node.name = name;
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
    node.scriptChild = new props.script();
    node.scriptChild!.node = node;
  }

  // future solution
  if (props.childern)
    for (const key in props.childern) {
      createNode({ ...props.childern[key], parent: node }, key);
    }
  // temp solution
  for (const key in props) {
    if (isChildKey(key)) createNode({ ...props[key], parent: node }, key);
  }

  node.id = nodeCounter++;

  return node;
}

export class Node implements TNode {
  name!: string;
  id!: number;
  parent!: TNode;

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
  scriptChild?: TScriptChild; // temp solution

  getChilds(): Node[] {
    return Object.keys(this).reduce(
      (prev, key) => (isChildKey(key) ? [...prev, (this as TNode)[key]] : prev),
      [] as Node[],
    );
  }

  get position(): Vector2 {
    return this.transform.p;
  }
  set position({ x, y }) {
    for (const child of this.getChilds()) {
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

    for (const child of this.getChilds()) {
      child.rotation = child.rotation - this.rotation + z;
    }

    this.transform.rz = z;
  }

  get scale(): Vector2 {
    return this.transform.s;
  }
  set scale({ x, y }) {
    for (const child of this.getChilds()) {
      child.scale.x = (child.scale.x / this.scale.x) * x;
      child.scale.y = (child.scale.y / this.scale.y) * y;
    }

    this.transform.s.x = x;
    this.transform.s.y = y;

    this.sprite?.reload();
  }

  clone(parent = this.parent): TNode {
    const newObj: TObj<any> = {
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
      if (!(key in newObj) && !keywords.includes(key)) newObj[key] = this[key];
    }

    const props = deepCopy(newObj) as NodeProps;

    const newNode = createNode(Object.assign(props, { parent, script: this.script }), this.name);
    newNode.scriptChild?.start?.();

    return newNode;
  }

  destroy() {
    for (const child of this.getChilds()) child.destroy();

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
    node: TNode;
    start?: () => {};
    update?: (deltaTime?: number) => {};
    render?: () => {};
  };
  scriptChild?: any; // temp object

  getChilds: () => TNode[];
  clone: () => void;
  destroy: () => void;

  [key: string]: any; // TNode
};

type NodeProps = {
  rect?: Vector2;
  parent: TNode;
  transform?: TransformProps;

  text?: TextProps;
  sprite?: SpriteProps;
  physics?: PhysicsProps;
  audio?: AudioProps;

  collider?: ColliderProps;
  animation?: AnimationProps;

  childern?: NodeProps[];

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
  update?: (deltaTime?: number) => {};
  render?: () => {};
};
