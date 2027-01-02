import { type TFileNode } from "../lib/types";
import { readFile } from "../lib/editorfs";
import { useArrow } from "../lib/hooks";
import { FileElement } from "../lib/components/FileElement";
import { refreshHierarchy } from "./Hierarchy";
import { setNameInput } from "../ui/NameInput";
import { getDragData, setDragData } from "../ui/DragData";
import { InspectorDisplay } from "../files/InspectorDisplay";
import { setInspector } from "../inspector/Inspector";
import { setComponents } from "./components/componentsLib";
import { setContextMenu } from "../ui/ContextMenu";

export function Node({ parent, name, object, deep }: NodeProps) {
  const isMain = deep === 0;
  if (!object.children) object.children = [];
  const children: any[] = object.children;

  const arrowSignal = useArrow(isMain, children.length > 0);

  const onMouseUp = () => {
    const dragData = getDragData();

    if (!dragData || dragData.name === name) return;

    for (const child of children) {
      if (child.name === dragData.name) return;
    }

    // hierarchy to hierarchy is moving
    if (dragData.from === `hierarchy`) {
      object.children.push(dragData.file);
      deleteNode(dragData.parent, dragData.file);
    } else {
      const dragDataFile = readFile(dragData.path)!;
      if (dragDataFile.type !== `node`) return;
      object.children.push(dragDataFile);
    }

    refreshHierarchy();
  };

  function ChildrenElement() {
    return children.map((child: any) => (
      <Node parent={object} object={child} key={child.name} name={child.name} deep={deep + 1} />
    ));
  }

  return FileElement({
    deep,
    name,
    arrowSignal,
    ChildrenElement,
    onClick: () =>
      !isMain
        ? setComponents({ object, name })
        : setInspector(<InspectorDisplay file={object} name={name} />),
    onMouseDown: () => {
      if (!isMain) setDragData({ from: `hierarchy`, parent, file: object, name });
    },

    onContextMenu: ({ pageX, pageY }) => {
      setContextMenu({
        x: pageX,
        y: pageY,
        "New Node": () => {
          setNameInput({
            cb: (newName: string) => {
              if (Object.keys(object).includes(newName)) return;

              object.children.push(defaultNode(newName));

              arrowSignal.set(true);
              refreshHierarchy();
            },
            value: ``,
          });
        },
        Rename:
          !isMain &&
          (() => {
            setNameInput({
              cb: (newName: string) => {
                if (name === newName || parent[newName]) return;

                object.name = newName;
                refreshHierarchy();
              },
              value: name,
            });
          }),
        Delete:
          !isMain &&
          (() => {
            deleteNode(parent, object);
            refreshHierarchy();
          }),
      });
    },

    onMouseUp,
  });
}

function deleteNode(parent: TFileNode, object: TFileNode): void {
  parent.children!.splice(parent.children!.indexOf(object), 1);
}

function defaultNode(name: string): TFileNode {
  return {
    type: `node`,
    name: name,
    active: true,
    visible: true,
    zIndex: 0,
    transform: {
      position: { x: 0, y: 0 },
      rotation: 0,
      scale: { x: 1, y: 1 },
    },
    children: [],
  };
}

type NodeProps = {
  parent: any;
  object: any;
  name: string;
  deep: number;
};
