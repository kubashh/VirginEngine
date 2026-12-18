import { buildProject } from "../../shared/buildProject/buildProject";
import { createSignal, type Signal } from "../lib/signal";
import { project } from "../lib/consts";
import { Window } from "../lib/components/Window";

const optionsSignal: Signal<string[]> = createSignal<string[]>([]);

export function updateViewportSize(): void {
  const arr = project.config.viewportSize.split(`x`);
  if (arr.length !== 2)
    throw new Error(`viewportSize must contain one 'x', 'WIDTHxHEIGHT'. e.g. '1920x1080`);
  const height = arr[1];
  const widthArr = arr[0].split(`-`);

  optionsSignal.set([`${widthArr[0]}/${height}`, ...(widthArr[1] ? [`${widthArr[1]}/${height}`] : [])]);
}

export function Test() {
  const options = optionsSignal.use();
  const headerOptions = {
    ...options.reduce((old, key) => ({ ...old, [key]: () => setAspectRatio(key) }), {}),
    Restart: () => {
      setTestSceneSignal(``);
      setTimeout(testProject);
      console.clear();
    },
    Exit: () => {
      setTestSceneSignal(``);
      console.clear();
    },
  };

  return (
    <Window
      name="Test"
      id="test"
      className="h-screen w-screen"
      style={{ display: `none` }} // default hidden
      headerOptions={headerOptions}
    >
      <div className="flex justify-center bg-zinc-950">
        <iframe
          title="scene"
          id="test-frame"
          className="box-content border-x border-zinc-400"
          style={{ aspectRatio: options[0], maxHeight: window.innerHeight - 24 }}
        />
      </div>
    </Window>
  );
}

export function setTestSceneSignal(srcdoc: string): void {
  const element = document.getElementById(`test`);
  if (element) {
    element.style.display = srcdoc ? `` : `none`;
  }

  const iframeElement = document.getElementById(`test-frame`);
  if (iframeElement instanceof HTMLIFrameElement) {
    iframeElement.srcdoc = srcdoc;
  }
}

function setAspectRatio(ratio: string): void {
  const iframeElement = document.getElementById(`test-frame`);
  if (iframeElement instanceof HTMLIFrameElement) {
    iframeElement.style.aspectRatio = ratio;
  }
}

export async function testProject(): Promise<void> {
  setTestSceneSignal(await buildProject(project, false));
}

window.addEventListener(`resize`, () => {
  const iframeElement = document.getElementById(`test-frame`);
  if (iframeElement) {
    iframeElement.style.maxHeight = `${window.innerHeight - 24}px`;
  }
});
