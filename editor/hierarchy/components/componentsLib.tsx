import { type TFile } from "../../lib/consts";
import { capitalize, deepCopy, getType } from "../../lib/util";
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

export function setComponents(props: ComponentsProps) {
  setInspector(<Components {...props} />);
}

function Components({ name, object }: ComponentsProps) {
  const refresh = useRefresh();

  return (
    <div key={`${name}${JSON.stringify(object)}`}>
      <h2 className="mb-3 ml-3 text-xl font-bold">{name}</h2>
      <TypeInput object={object} access="active" type="boolean" />
      <TypeInput object={object} access="visible" type="boolean" />
      <TypeInput object={object} access="zIndex" type="number" />
      <Transform transform={object.transform} />

      {/* components if exists */}
      <Component object={object} name="rect" component={rect} refresh={refresh} />
      <Component object={object} name="text" component={text} refresh={refresh} />
      <Component object={object} name="sprite" component={sprite} refresh={refresh} />
      <Component object={object} name="physics" component={physics} refresh={refresh} />
      <Component object={object} name="audio" component={audio} refresh={refresh} />
      <Component object={object} name="script" component={script} refresh={refresh} />

      {/* add specific component if not exists */}
      <AddComponent object={object} name="rect" component={rect} refresh={refresh} />
      <AddComponent object={object} name="text" component={text} refresh={refresh} />
      <AddComponent object={object} name="sprite" component={sprite} refresh={refresh} />
      <AddComponent object={object} name="physics" component={physics} refresh={refresh} />
      <AddComponent object={object} name="audio" component={audio} refresh={refresh} />
      <AddComponent object={object} name="script" component={script} refresh={refresh} />
    </div>
  );
}

function Component({ object, name, component, refresh }: ComponentProps) {
  const onRemove = () => {
    if (component.remove) {
      for (const key of component.remove) {
        delete object[key];
      }
    }
    delete object[name];
    refresh();
  };

  completeObjectEmptyFileds(object, name, component);

  return object[name] ? (
    typeof component.initValue === `string` ? (
      <Script object={object} refresh={refresh} />
    ) : (
      <InspectorSection key={name} text={capitalize(name)} onRemove={onRemove}>
        {toChildren(object, name, component.initValue).map((props) => (
          <TypeInput key={props.access} object={props.object} access={props.access} type={props.type} />
        ))}
      </InspectorSection>
    )
  ) : null;
}

// prevent object empty filed errer when some prop is added & remove legacy filds
function completeObjectEmptyFileds(object: TObj<any>, name: string, component: TComponent) {
  const componentInitValue = component.initValue;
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
    (prev, access) => [
      ...prev,
      {
        object: object[name],
        access: access,
        type: getType(object[name][access]),
      },
    ],
    [] as { object: TFile; access: string; type: VTypes }[],
  );
}

function AddComponent({ object, name, component, refresh }: AddComponentProps) {
  const addComponent = () => {
    object[name] = deepCopy(component.initValue);
    if (component.deps) {
      for (const key of component.deps) {
        if (!object[key]) object[key] = deepCopy(component.initValue);
      }
    }

    refresh();
  };

  return !object[name] ? (
    <button className="mt-3 mb-6 px-3 py-2 hover:text-zinc-400" onClick={addComponent}>
      + {capitalize(name)}
    </button>
  ) : null;
}

type TComponent = {
  initValue: TObj<any> | string;
  deps?: string[];
  remove?: string[];
};

type ComponentsProps = {
  object: TFile;
  name: string;
};

type ComponentProps = {
  object: TFile;
  name: string;
  component: TComponent;
  refresh: () => void;
};

type AddComponentProps = ComponentProps;
