import { activeNodes, nodes, visibleNodes } from "../values/consts";
import { onresize, removeFromArray } from "../util/basicFunctions";
import { Node, renderOrderDirtyTrue } from "../components/Node";
import { clearTimers } from "./Timer";
import { clearInput } from "./Input";

export let creatingScene: boolean = false;

export class Scene {
  static current: Scene | undefined;

  root: Node;

  camera = { position: { x: 0, y: 0 } }; // on change update root pos = update all pos + shaking + resize

  constructor(props: SceneProps) {
    onresize();

    creatingScene = true;
    // @ts-ignore
    this.root = Node.create(props, {} as Node as any);
    creatingScene = false;
    removeFromArray(nodes, this.root); // remove root node
    removeFromArray(activeNodes, this.root);
    removeFromArray(visibleNodes, this.root);

    for (const node of [...nodes]) {
      if (node.active) node.scriptInstance?.start?.();
    }

    renderOrderDirtyTrue();
  }

  close() {
    try {
      this.root.destroy();
    } finally {
      clearTimers();

      nodes.length = 0;
      activeNodes.length = 0;
      visibleNodes.length = 0;

      // clear Input
      clearInput();

      // clear scene
      for (const key in this) {
        delete this[key];
      }
    }
  }
}

type SceneProps = { name: string; [key: string]: any };
