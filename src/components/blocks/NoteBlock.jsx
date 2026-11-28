export default function NoteBlock({ state, setState }) {
  return (
    <textarea
      value={state.text ?? ""}
      onChange={(changeEvent) => setState({ text: changeEvent.target.value })}
      placeholder="Écris ici…"
      className="h-full w-full resize-none bg-transparent p-3 text-sm outline-none placeholder:text-slate-400"
    />
  );
}
