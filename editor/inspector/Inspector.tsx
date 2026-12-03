import { buildProject } from "../build/buildProject";
import { createSignal } from "../lib/signal";
import { config, project } from "../lib/consts";
import { downloadFile } from "../lib/util";
import { Window } from "../lib/components/Window";
import { InspectorSection } from "./InspectorSection";
import { showDocs } from "../ui/Docs";
import { saveProject, saveProjectFile, setSetUp } from "../ui/LoadData";
import { testProject } from "../ui/Test";

const inspectorSignal = createSignal<React.ReactNode>(null);

const editorOpctions = {
  Docs: showDocs,
  Test: testProject,
  Config: () => inspectorSignal.set(<Config />),
  File: {
    Save: () => saveProject(),
    SaveToFile: () => saveProjectFile(),
    Build: buildProjectToFile,
    Load: () => setSetUp(false),
  },
};

export function setInspector(node: React.ReactNode) {
  inspectorSignal.set(node);
}

function Config() {
  return (
    <InspectorSection
      text={`Config (${config.gameName})`}
      childs={Object.keys(config)
        .filter((key) => key !== `type` && key !== `gameName`)
        .map((key) => ({ text: key, object: config, access: key }))}
    />
  );
}

async function buildProjectToFile(): Promise<void> {
  downloadFile(
    `${config.gameName}.${config.hydrateCanvasId ? `js` : `html`}`,
    await buildProject(project, true),
  );
}

export function Inspector() {
  return (
    <Window
      name="Inspenctor"
      className="row-span-2 w-(--w3) border-l border-zinc-400"
      headerOptions={editorOpctions}
    >
      <div className="scrollbar-y p-2">
        <InspectorComponent />
      </div>
    </Window>
  );
}

function InspectorComponent() {
  const inspector = inspectorSignal.use();
  return inspector;
}
