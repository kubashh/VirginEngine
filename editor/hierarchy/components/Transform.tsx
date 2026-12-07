import { type TTransform } from "../../lib/consts";
import { InspectorSection } from "../../inspector/InspectorSection";
import { TypeInput } from "../../lib/typeInput/TypeInput";

export function Transform({ transform }: TransformProps) {
  return (
    <>
      <InspectorSection text="Position">
        <TypeInput object={transform.position} access="x" type="number" />
        <TypeInput object={transform.position} access="y" type="number" />
      </InspectorSection>
      <InspectorSection text="Rotation">
        <TypeInput object={transform} access="rotation" type="number" />
      </InspectorSection>
      <InspectorSection text="Scale">
        <TypeInput object={transform.scale} access="x" type="number" />
        <TypeInput object={transform.scale} access="y" type="number" />
      </InspectorSection>
    </>
  );
}

type TransformProps = {
  transform: TTransform;
};
