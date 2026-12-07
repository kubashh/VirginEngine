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

// export function EnumType<T>(...options: T[]): TEnumType {
//   if (options.length === 0) throw new Error(`Enum must have options!`);
//   if (options.find((opt) => typeof opt === `string` && opt.includes(`|`)))
//     throw new Error(`Enum cannot hold string option with '|' char!`);
//   let str = `Enum<`;
//   for (const option of options) {
//     str += JSON.stringify(option) + `|`;
//   }

//   return (str.slice(0, -1) + `>`) as TEnumType;
// }

function enumTypeToOptions<T>(enumType: TEnumType): T[] {
  return enumType
    .slice(`Enum<`.length, -`>`.length)
    .split(`|`)
    .map((opt) => JSON.parse(opt)) as T[];
}

export type TEnumType = `Enum<${string}>` | `Enum<${string}|${string}>`;
