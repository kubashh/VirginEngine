import { config } from "../lib/consts";
import { TypeInput } from "../lib/typeInput/TypeInput";
import { InspectorSection } from "./InspectorSection";

export function Config() {
  return (
    <InspectorSection text={`Config (${config.gameName})`}>
      <TypeInput object={config} access="version" type="string" />
      <TypeInput object={config} access="author" type="string" />
      <TypeInput object={config} access="description" type="string" />
      <TypeInput object={config} access="startingSceneName" type="string" />
      <TypeInput object={config} access="viewportSize" type="string" />
      <TypeInput object={config} access="iconPath" type="string" />
      <TypeInput object={config} access="hydrateCanvasId" type="string" />
      <TypeInput object={config} access="devPerformanceInfo" type="boolean" />
    </InspectorSection>
  );
}
