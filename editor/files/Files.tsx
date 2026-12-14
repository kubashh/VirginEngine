import { files } from "../lib/consts";
import { useRefresh } from "../lib/hooks";
import { Window } from "../lib/components/Window";
import { File } from "./File";

const refreshFilesRef = { refresh() {} };

export function refreshFiles(): void {
  refreshFilesRef.refresh();
}

export function Files() {
  return (
    <Window name="Files" className="h-(--h2) w-(--w2)">
      <div className="scrollbar-y">
        <FilesComponent />
      </div>
    </Window>
  );
}

function FilesComponent() {
  refreshFilesRef.refresh = useRefresh();

  return <File refreshParent={refreshFiles} file={files} name="files" path="files" deep={0} />;
}
