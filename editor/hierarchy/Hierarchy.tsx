import { type TFileScene } from "../lib/types";
import { createSignal } from "../lib/signal";
import { readFile } from "../lib/editorfs";
import { useRefresh } from "../lib/hooks";
import { Window } from "../lib/components/Window";
import { Node } from "./Node";
import { setInspector } from "../inspector/Inspector";

const hierarchySignal = createSignal<TFileScene | null>(null, () => {
  setInspector(null); // close inspector
});

const refreshHierarchyRef = { refresh() {} };

export function setHierarchy(file: TFileScene): void {
  hierarchySignal.set(file);
}

export function refreshHierarchy(): void {
  refreshHierarchyRef.refresh();
}

export function Hierarchy() {
  return (
    <Window name="Hierarchy" className="h-(--h1) w-(--w2) border-b border-zinc-400">
      <div className="scrollbar-y">
        <HierarchyComponent />
      </div>
    </Window>
  );
}

function HierarchyComponent() {
  const currentScene = hierarchySignal.use();
  refreshHierarchyRef.refresh = useRefresh();

  if (!currentScene) return null;
  return <Node object={currentScene} parent={readFile(`files.Scenes`)} name={currentScene.name} deep={0} />;
}
