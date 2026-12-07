export function InspectorSection({ text, onRemove, children }: InspectorSectionProps) {
  return (
    <div className="mt-4 border-b-2 border-zinc-950 pb-2">
      <div className="flex">
        <h2 className="mb-2 border-l-4 border-zinc-800 pl-2 text-xl font-semibold">{text}</h2>
        {onRemove ? (
          <button className="mr-4 ml-auto hover:text-zinc-400" onClick={onRemove}>
            Remove
          </button>
        ) : null}
      </div>
      {children}
    </div>
  );
}

type InspectorSectionProps = {
  text: string;
  onRemove?: () => void;
  children: React.ReactNode;
};
