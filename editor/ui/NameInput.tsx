import { useEffect, useRef } from "react";
import { createSignal } from "../lib/signal";
import { capitalize, decapitalize } from "../lib/util";

const nameInputSignal = createSignal<TNameInput | null>(null);

export function setNameInput(props: TNameInput | null): void {
  nameInputSignal.set(props);
}

export function NameInput() {
  const ref = useRef<HTMLInputElement>(null);
  const props = useNameInput(ref);

  return props ? (
    <input
      ref={ref}
      type="text"
      className="translate-x-[calc(50vw-50%)] translate-y-[calc(50vh-50%)] text-4xl"
      {...props}
      autoFocus
    />
  ) : null;
}

function useNameInput(ref: React.RefObject<HTMLInputElement | null>): TInputProps | null {
  const nameInput = nameInputSignal.use();
  const { cb, value, allow, lowerCase } = getPropsSave(nameInput);

  useEffect(() => {
    if (!ref) return;

    function handler({ target }: MouseEvent) {
      if (ref.current && !ref.current.contains(target as Node)) onReturn(nameInput);
    }

    document.addEventListener(`mousedown`, handler);

    return () => document.removeEventListener(`mousedown`, handler);
  });

  return (
    cb && {
      value,
      onChange: ({ target }: { target: { value: string } }) => {
        const newValue = lowerCase ? decapitalize(target.value) : capitalize(target.value);

        setNameInput({ cb, value: newValue, allow, lowerCase });
      },
      onKeyDown: ({ key }: React.KeyboardEvent<HTMLInputElement>) => key === `Enter` && onReturn(nameInput),
    }
  );
}

function onReturn(nameInput: TNameInput | null): void {
  const { cb, value, allow } = getPropsSave(nameInput);
  if (cb && allow.test(value) && /[a-zA-Z]/.test(value[0])) {
    cb(value);
  }
  setNameInput(null);
}

function getPropsSave(nameInput: TNameInput | null): TSafeProps {
  console.log(nameInput?.allow);
  return {
    cb: nameInput && nameInput.cb,
    value: (nameInput && nameInput.value) ?? ``,
    allow: (nameInput && nameInput.allow) ?? /^[a-zA-Z0-9_]+$/g,
    lowerCase: (nameInput && nameInput.lowerCase) ?? false,
  };
}

type TNameInput = {
  cb: (arg: string) => void;
  value: string;
  allow?: RegExp;
  lowerCase?: boolean;
};

type TSafeProps = {
  cb: ((arg: string) => void) | null;
  value: string;
  allow: RegExp;
  lowerCase: boolean;
};

type TInputProps = {
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
};
