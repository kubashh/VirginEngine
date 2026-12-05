import { useCreateSignal } from "../signal";
import { camelToTitleCase, getType, zswitch } from "../util";
import { BooleanInput } from "./BooleanInput";
import { NumberInput } from "./NumberInput";
import { StringInput } from "./StringInput";
import { EnumInput } from "./EnumInput";

export function TypeInput({ object, access, type: defType }: TypeInputProps) {
  const sig = useCreateSignal(object[access], () => {
    object[access] = sig.get();
  });
  const type = defType || sig.get().type || getType(sig.get());

  return (
    <div className="grid w-full grid-cols-[auto_1fr] gap-3">
      <div className="flex gap-3">
        <span>{camelToTitleCase(access)}</span>
        <span className="text-green-500">: {type}</span>
        <span>=</span>
      </div>
      {zswitch(type, {
        boolean: () => <BooleanInput sig={sig} />,
        number: () => <NumberInput sig={sig} />,
        string: () => <StringInput sig={sig} />,
        array: () => null,
        object: () => null,
        function: () => null,
        enum: () => <EnumInput sig={sig} />,
        else: () => <div>Unsoported Element</div>,
      })}
    </div>
  );
}

type TypeInputProps = {
  object: TObj<any>;
  access: string;
  type?: VTypes;
};
