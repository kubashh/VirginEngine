import { type Signal } from "../signal";
import { useConst } from "../hooks";

export function EnumInput<T>({ sig, type }: { sig: Signal<T>; type: TEnumType }) {
  const options = enumTypeToOptions<T>(type);
  const isNumber = useConst(typeof options[0] === `number`);
  return (
    <select
      className="w-full border-b border-zinc-400 accent-green-600"
      defaultValue={sig.get() as string} // do not need use, because select is automaticly updated by browser
      onChange={({ target }) => {
        sig.set((isNumber ? Number(target.value) : target.value) as T);
      }}
    >
      {options.map((option) => (
        <option key={option as string} value={option as string}>
          {option as string}
        </option>
      ))}
    </select>
  );
}

function enumTypeToOptions<T>(enumType: TEnumType): T[] {
  console.log(enumType);
  return enumType
    .slice(`Enum<`.length, -`>`.length)
    .split(`|`)
    .map((opt) => JSON.parse(opt)) as T[];
}

export type TEnumType = `Enum<${string}>` | `Enum<${string}|${string}>`;
