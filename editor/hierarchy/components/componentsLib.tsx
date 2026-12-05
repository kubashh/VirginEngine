import { type TFile } from "../../lib/consts";
import { capitalize, deepCopy } from "../../lib/util";
import { useRefresh } from "../../lib/hooks";
import { TypeInput } from "../../lib/typeInput/TypeInput";
import { Enum } from "../../lib/typeInput/EnumInput";
import { Script } from "./Script";
import { Transform } from "./Transform";
import { InspectorSection } from "../../inspector/InspectorSection";
import { setInspector } from "../../inspector/Inspector";

const rect: TComponent = { initValue: { x: Enum(0, -1, 0, 1), y: Enum(0, -1, 0, 1) }, remove: [`text`] };
const text: TComponent = {
  initValue: {
    value: ``,
    color: `white`,
    fontSize: 20,
    textAlign: Enum(`center`, `left`, `center`, `right`),
    textBaseline: Enum(`middle`, `bottom`, `middle`, `top`),
  },
  deps: [`rect`],
};
const sprite: TComponent = { initValue: { color: ``, path: `files.Assets.Images.BoxImage` } };
const physics: TComponent = { initValue: { gravity: true } };
const audio: TComponent = { initValue: { path: ``, loop: false } };
const script: TComponent = { initValue: `class MyScript {\n}\n` };

const components: TObj<TComponent> = { rect, text, sprite, physics, audio, script };

export function setComponents(props: ComponentsProps) {
  setInspector(<Components {...props} />);
}

function Components(props: ComponentsProps) {
  const refresh = useRefresh();

  return (
    <div key={JSON.stringify(props)}>
      <h2 className="mb-3 ml-3 text-xl font-bold">{props.name}</h2>
      <TypeInput object={props.object} access="active" type="boolean" />
      <TypeInput object={props.object} access="visible" type="boolean" />
      <TypeInput object={props.object} access="zIndex" type="number" />
      <Transform transform={props.object.transform} />
      {Object.keys(components)
        .toSorted((a, b) => Number(!!props.object[b]) - Number(!!props.object[a]))
        .map((key) => (
          <Component refresh={refresh} {...props} key={key} name={key} />
        ))}
    </div>
  );
}

function Component({ name, refresh, required, ...props }: ComponentProps) {
  const remove = () => {
    if (components[name].remove) {
      for (const key of components[name].remove) {
        delete props.object[key];
      }
    }
    delete props.object[name];
    refresh();
  };

  const addComponent = () => {
    if (required) return;

    props.object[name] = deepCopy(components[name].initValue);
    if (components[name].deps) {
      for (const key of components[name].deps) {
        if (!props.object[key]) props.object[key] = deepCopy(components[key].initValue);
      }
    }

    refresh();
  };

  completeObjectEmptyFileds(props.object, name);

  return props.object[name] ? (
    typeof components[name].initValue === `string` ? (
      <Script object={props.object} refresh={refresh} />
    ) : (
      <InspectorSection
        key={name}
        text={capitalize(name)}
        childs={toChildren(props.object, name, components[name].initValue)}
        {...{ ...props, onRemove: !required ? remove : undefined }}
      />
    )
  ) : (
    <AddComponent text={capitalize(name)} onClick={addComponent} />
  );
}

// prevent object empty filed errer when some prop is added & remove legacy filds
function completeObjectEmptyFileds(object: TObj<any>, name: string) {
  const componentInitValue = components[name].initValue;
  if (typeof componentInitValue === `object`) {
    // add empty filed features
    for (const key in componentInitValue) {
      if (object[name] && !object[name][key]) {
        object[name][key] = componentInitValue[key];
      }
    }
    // remove legacy fiids
    for (const key in object[name]) {
      if (!(key in componentInitValue)) delete object[key];
    }
  }
}

function toChildren(object: TFile, name: string, obj: TObj<any>) {
  return Object.keys(obj).reduce(
    (prev, e) => [
      ...prev,
      {
        object: object[name],
        access: e,
      },
    ],
    [] as { object: TFile; access: string }[],
  );
}

function AddComponent({ text, onClick }: AddComponentProps) {
  return (
    <button className="mt-3 mb-6 px-3 py-2 hover:text-zinc-400" onClick={onClick}>
      + {text}
    </button>
  );
}

type TComponent = {
  initValue: TObj<any> | string;
  deps?: string[];
  remove?: string[];
};

type AddComponentProps = {
  text: string;
  onClick: () => void;
};

type ComponentsProps = {
  name: string;
  parent: TFile;
  object: TFile;
};

type ComponentProps = {
  name: string;
  required?: boolean;
  refresh: () => void;
  parent: TFile;
  object: TFile;
};
