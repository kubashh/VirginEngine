import { useCreateSignal } from "../signal";
import { camelToTitleCase, zswitch } from "../util";
import { BooleanInput } from "./BooleanInput";
import { NumberInput } from "./NumberInput";
import { StringInput } from "./StringInput";
import { EnumInput, type TEnum } from "./EnumInput";

export function TypeInput({ object, access, type }: TypeInputProps) {
  const sig = useCreateSignal(object[access], () => {
    object[access] = sig.get();
  });

  const strType: VTypes | `enum` = typeof type === `string` ? type : `enum`;

  return (
    <div className="grid w-full grid-cols-[auto_1fr] gap-3">
      <div className="flex gap-3">
        <span>{camelToTitleCase(access)}</span>
        <span className="text-green-500">: {strType}</span>
        <span>=</span>
      </div>
      {zswitch(strType, {
        boolean: () => <BooleanInput sig={sig} />,
        number: () => <NumberInput sig={sig} />,
        string: () => <StringInput sig={sig} />,
        array: () => null,
        object: () => null,
        enum: () => <EnumInput sig={sig} />,
        else: () => <div>Unsoported Element</div>,
      })}
    </div>
  );
}

type TypeInputProps = {
  object: TObj<any>;
  access: string;
  type: VTypes | TEnum<any>;
};
