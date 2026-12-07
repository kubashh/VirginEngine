import { audioIconSrc, defaultAssets } from "../lib/assets/assets";
import { type TFile } from "../lib/types";
import { deepCopy } from "../lib/util";
import { useArrow } from "../lib/hooks";
import { FileElement } from "../lib/components/FileElement";
import { refreshHierarchy, setHierarchy } from "../hierarchy/Hierarchy";
import { refreshFiles } from "./Files";
import { InspectorDisplay } from "./InspectorDisplay";
import { setComponents } from "../hierarchy/components/componentsLib";
import { setInspector } from "../inspector/Inspector";
import { getDragData, setDragData } from "../ui/DragData";
import { setNameInput } from "../ui/NameInput";
import { setContextMenu } from "../ui/ContextMenu";

export function File({ parent, file, name, deep, path }: FileProps) {
  const isMain = deep === 0;
  const isScenes = name === `Scenes`;
  if (!isMain) path += `.${name}`;
  const isFolder = file.type === `folder`;
  const arrowSignal = useArrow(isMain, isFolder, getSrcFromFile(file));

  const onMouseUp = () => {
    if (!isFolder) return;

    const dragData = getDragData();

    if (!dragData || dragData.name === name || file[dragData.name]) return;

    file[dragData.name] = dragData.file; // hierarchy to files means copy Node as Prefab
    // files to files means move
    if (dragData.from === `files`) {
      delete dragData.parent[dragData.name];
    }
    refreshFiles();
  };

  const onDoubleClick = () => file.type === `scene` && setHierarchy(file);

  function ChildrenElement() {
    return (
      file.type !== `scene` &&
      Object.keys(file).map(
        (key) =>
          key !== `type` && (
            <File parent={file} file={file[key]} name={key} key={key} deep={deep + 1} path={path} />
          ),
      )
    );
  }

  const newArrElement = (type: string, defValue: TFile | {}): (() => void) | false =>
    isFolder &&
    (() =>
      setNameInput({
        cb: (newName: string) => {
          file[newName] = { type, ...defValue };

          arrowSignal.set(true);
          refreshFiles();
        },
      }));

  // this is JSX
  return FileElement({
    deep,
    name,
    arrowSignal,
    onClick: () =>
      file.type !== `node`
        ? setInspector(<InspectorDisplay path={path} file={file} name={name} />)
        : setComponents({ object: file, name }),
    onMouseDown: () => {
      if (!isMain) setDragData({ from: `files`, parent, file, name });
    },

    onContextMenu: ({ pageX, pageY }) => {
      setContextMenu({
        x: pageX,
        y: pageY,
        "New File": !isScenes && newArrElement(`txt`, {}),
        "New Image": !isScenes && newArrElement(`img`, deepCopy(defaultAssets.boxImg)),
        "New Audio": !isScenes && newArrElement(`audio`, deepCopy(defaultAssets.audio)),
        "New Folder": !isScenes && newArrElement(`folder`, {}),
        "New Scene":
          isFolder &&
          isScenes &&
          (() =>
            setNameInput({
              cb: (newName: string) => {
                file[newName] = { type: `scene`, name: newName };

                arrowSignal.set(true);
                refreshFiles();
              },
            })),
        "Copy Path": file.type !== `folder` && (() => navigator.clipboard.writeText(path)),
        Rename:
          !isMain &&
          !isScenes &&
          (() =>
            setNameInput({
              cb: (newName: string) => {
                if (name === newName) return;

                delete parent[name];
                parent[newName] = file;
                if (parent[newName].type === `scene`) {
                  parent[newName].name = newName;
                  refreshHierarchy();
                }
                refreshFiles();
              },
              value: name,
            })),
        Delete:
          !isMain &&
          !isScenes &&
          (() => {
            delete parent[name];
            refreshFiles();
          }),
      });
    },

    ChildrenElement,
    onMouseUp,
    onDoubleClick,
  });
}

function getSrcFromFile(file: TFile): string | undefined {
  return file.type === `img` ? file?.src : file.type === `audio` ? audioIconSrc : undefined;
}

type FileProps = {
  parent: any;
  file: any;
  name: string;
  path: string;
  deep: number;
};
