import docs from "../../docs/docs.md";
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

export function showDocs(): void {
  const docsElement = document.getElementById(`docs`);
  if (docsElement) docsElement.style.display = ``;
}

function hideDocs(): void {
  const docsElement = document.getElementById(`docs`);
  if (docsElement) docsElement.style.display = `none`;
}
