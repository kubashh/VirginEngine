import docs from "../lib/assets/docs.md";
import { Window } from "../lib/components/Window";

export function Docs() {
  return (
    <Window
      name="Docs"
      id="docs"
      className="h-screen w-screen"
      style={{ display: `none` }}
      headerOptions={{ Exit: hideDocs }}
    >
      <div className="docs scrollbar-y">
        <div className="markdown" dangerouslySetInnerHTML={{ __html: docs }}></div>
      </div>
    </Window>
  );
}

export function showDocs() {
  const docsElement = document.getElementById(`docs`);
  if (docsElement) docsElement.style.display = ``;
}

function hideDocs() {
  const docsElement = document.getElementById(`docs`);
  if (docsElement) docsElement.style.display = `none`;
}
