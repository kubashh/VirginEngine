import { audioIconSrc, boxSpriteSrc, inpactSoundSrc } from "../lib/assets/assets";
import { type TFile, type TFileFolder } from "../lib/types";
import { deleteFile, getDirname, joinPath, moveFile, readFile, writeFile } from "../lib/editorfs";
import { useArrow, useRefresh } from "../lib/hooks";
import { FileElement } from "../lib/components/FileElement";
import { refreshHierarchy, setHierarchy } from "../hierarchy/Hierarchy";
import { refreshFiles } from "./Files";
import { InspectorDisplay } from "./InspectorDisplay";
import { setComponents } from "../hierarchy/components/componentsLib";
import { setInspector } from "../inspector/Inspector";
import { getDragData, setDragData } from "../ui/DragData";
import { setNameInput } from "../ui/NameInput";
import { setContextMenu } from "../ui/ContextMenu";

export function File({ refreshParent, name, deep, path }: FileProps) {
  const refresh = useRefresh();

  const isMain = deep === 0;
  const isScenes = name === `Scenes`;
  if (!isMain) path += `.${name}`;

  const file: TFile | TFileFolder | any | null = readFile(path);
  if (!file) return null;
  const isFolder = file.type === `folder`;
  const arrowSignal = useArrow(isMain, isFolder, getSrcFromFile(file));

  const onMouseUp = () => {
    if (!isFolder) return;

    const dragData = getDragData();

    if (!dragData || dragData.name === name || file[dragData.name]) return;

    // files to files means move
    if (dragData.from === `files`) {
      moveFile(dragData.path, joinPath(path, dragData.name));
    } else {
      file[dragData.name] = dragData.file; // hierarchy to files means copy Node as Prefab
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
            <File
              refreshParent={refresh}
              file={file[key]}
              name={key}
              key={key}
              deep={deep + 1}
              path={path}
            />
          ),
      )
    );
  }

  const newArrElement = (defValue: TFile | TFileFolder): (() => void) | false =>
    isFolder &&
    (() =>
      setNameInput({
        cb: (newName: string) => {
          writeFile(joinPath(path, newName), defValue as TFile);

          arrowSignal.set(true);
          refresh();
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
      if (!isMain) setDragData({ from: `files`, path, name });
    },

    onContextMenu: ({ pageX, pageY }) => {
      setContextMenu({
        x: pageX,
        y: pageY,
        // "New File": !isScenes && newArrElement({ type: `txt` }),
        "New Image": !isScenes && newArrElement({ type: `img`, src: boxSpriteSrc, quality: 1 }),
        "New Audio": !isScenes && newArrElement({ type: `audio`, src: inpactSoundSrc, quality: 1 }),
        "New Folder": !isScenes && newArrElement({ type: `folder` }),
        "New Scene":
          isFolder &&
          isScenes &&
          (() =>
            setNameInput({
              cb: (newName: string) => {
                writeFile(joinPath(path, newName), {
                  type: `scene`,
                  name: newName,
                  children: [],
                });

                arrowSignal.set(true);
                refresh();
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

                moveFile(joinPath(getDirname(path), name), joinPath(getDirname(path), newName));

                const object = readFile(joinPath(getDirname(path), newName))!;
                if (object.type === `scene` || object.type === `node`) {
                  object.name = newName; // if is scene or node update name
                  refreshHierarchy();
                }
                setInspector(null); // inspector is not updated so better is to clese it
                refreshParent();
              },
              value: name,
            })),
        Delete:
          !isMain &&
          !isScenes &&
          (() => {
            deleteFile(path);
            refreshParent();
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
  refreshParent: () => void;
  file: any;
  name: string;
  path: string;
  deep: number;
};
