import { Node } from "../components/Node";
import { nodes, scenes } from "../values/consts";
import { deepCopy, onresize } from "../util/basicFunctions";
import { VirginEngine } from "./VirginEngine";
import {
  keysDown,
  keysPressed,
  keysUp,
  mouseButtonsDown,
  mouseButtonsPressed,
  mouseButtonsUp,
} from "./Input";

export class Scene {
  static current: Scene;

  root: Node;

  camera = { position: { x: 0, y: 0 } }; // on change update root pos = update all pos + shaking + resize

  constructor(name: string) {
    onresize();
    VirginEngine.timeScale = 0;

    const props: SceneProps = scenes[name];
    if (!props) throw new Error(`No such scene "${name}"!`);
    // @ts-ignore
    this.root = Node.create(deepCopy(props), {} as Node as any, name); // Node.create({ active: true, visible: true, zIndex: 0 }, {}, name);
    nodes.shift(); // remove root node
    // console.log(deepCopy(props));
    // for (const key in props) {
    //   console.log(deepCopy(props[key]));
    //   this.root.children.push(Node.create(deepCopy(props[key]), this.root, key));
    // }
    //  Node.create(deepCopy(props), {} as Node as any, name);
    VirginEngine.timeScale = 1;

    for (const node of nodes) node.scriptInstance?.start?.();
  }

  close() {
    this.root.destroy();

    nodes.length = 0;

    // clear Input
    keysPressed.clear();
    keysDown.clear();
    keysUp.clear();
    mouseButtonsPressed.clear();
    mouseButtonsDown.clear();
    mouseButtonsUp.clear();

    // clear scene
    for (const key in this) {
      delete this[key];
    }
  }
}

type SceneProps = { name: string; [key: string]: any };
