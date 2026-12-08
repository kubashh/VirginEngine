import { activeNodes, nodes, visibleNodes } from "../values/consts";
import { onresize, removeFromArray } from "../util/basicFunctions";
import { Node, renderOrderDirtyTrue } from "../components/Node";
import { clearTimers } from "./Timer";
import {
  keysDown,
  keysPressed,
  keysUp,
  mouseButtonsDown,
  mouseButtonsPressed,
  mouseButtonsUp,
} from "./Input";

export class Scene {
  static current: Scene | undefined;

  root: Node;

  camera = { position: { x: 0, y: 0 } }; // on change update root pos = update all pos + shaking + resize

  constructor(props: SceneProps) {
    onresize();

    // @ts-ignore
    this.root = Node.create(props, {} as Node as any);
    removeFromArray(nodes, this.root); // remove root node
    removeFromArray(activeNodes, this.root);
    removeFromArray(visibleNodes, this.root);

    renderOrderDirtyTrue();
  }

  close() {
    this.root.destroy();

    clearTimers();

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
