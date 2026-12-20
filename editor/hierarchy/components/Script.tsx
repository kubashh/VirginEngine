import { useEffect, useRef } from "react";
import { type TFileNode, type TObj } from "../../lib/types";
import { useRefresh } from "../../lib/hooks";
import { InspectorSection } from "../../inspector/InspectorSection";

export function Script({ object, refresh }: ScriptProps) {
  return object.script ? (
    <InspectorSection
      text="Script"
      children={ScriptInput({
        object,
        access: `script`,
      })}
      onRemove={() => {
        delete object.script;
        refresh();
      }}
    />
  ) : null;
}

function ScriptInput({ object, access }: StringInputProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const refresh = useRefresh();

  useEffect(refresh, [ref, refresh]);

  return (
    <textarea
      ref={ref}
      className="w-full resize-none"
      style={{ height: ref?.current?.scrollHeight }}
      value={object[access]}
      onChange={({ target }) => {
        object[access] = target.value;
        refresh();
      }}
    />
  );
}

type StringInputProps = {
  object: TObj<any>;
  access: string;
};

type ScriptProps = {
  object: TFileNode;
  refresh: () => void;
};
