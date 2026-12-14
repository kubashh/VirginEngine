import { useEffect } from "react";
import { createSignal } from "../lib/signal";
import { setCursorPointer } from "../lib/util";

const dragDataSignal = createSignal<TDragData | null>(null);

export function setDragData(props: TDragData | null): void {
  return dragDataSignal.set(props);
}

export function getDragData(): TDragData | null {
  return dragDataSignal.get();
}

export function DragData() {
  return (
    <div id="drag-data" className="cursor-pointer bg-[#000a] font-bold">
      <DragDataValue />
    </div>
  );
}

function DragDataValue(): string {
  const dragData = dragDataSignal.use();
  setCursorPointer(!!dragData);

  useEffect(() => {
    if (!dragData) return onMouseDown();

    window.addEventListener(`mousemove`, handleMouseMove);
    window.addEventListener(`mousedown`, onMouseDown);
    window.addEventListener(`mouseup`, handleMouseUp);

    return () => {
      window.removeEventListener(`mousemove`, handleMouseMove);
      window.removeEventListener(`mousedown`, onMouseDown);
      window.removeEventListener(`mouseup`, handleMouseUp);
    };
  });

  return dragData?.name || ``;
}

function handleMouseMove({ clientX, clientY, buttons }: MouseEvent): void {
  if (buttons !== 1) return;

  const follower = document.getElementById(`drag-data`);
  if (!follower) return;

  follower.style.display = ``;
  follower.style.left = `${clientX + 3}px`;
  follower.style.top = `${clientY + 3}px`;
}

function onMouseDown(): void {
  const follower = document.getElementById(`drag-data`);
  if (follower) follower.style.display = `none`; // disable unnecessary showing
}

function handleMouseUp(): void {
  setDragData(null);
}

type TDragData =
  | {
      name: string;
      from: `files`;
      path: string;
    }
  | {
      name: string;
      from: `hierarchy`;
      file: any;
      parent: any;
    };
