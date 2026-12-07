import { Node } from "../components/Node";
import { activeNodes, nodes, scenes, visibleNodes } from "../values/consts";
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
    this.root = Node.create(deepCopy(props), {} as Node as any, name);
    nodes.shift(); // remove root node
    activeNodes.shift(); // remove root node
    visibleNodes.shift(); // remove root node
    visibleNodes.toSorted((a, b) => a.zIndex - b.zIndex); // sort visibility

    VirginEngine.timeScale = 1;

    for (const node of nodes) node.scriptInstance?.start?.(); // run start scripts after scene created
  }

  close() {
    this.root.destroy();

    nodes.length = 0;
    activeNodes.length = 0;
    visibleNodes.length = 0;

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
