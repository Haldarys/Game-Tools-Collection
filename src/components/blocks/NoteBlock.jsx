import { Eraser, StickyNote } from "lucide-react";
import defineBlock from "./defineBlock";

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

export const noteDefinition = defineBlock({
  type: "note",
  label: "Note",
  icon: StickyNote,
  component: NoteBlock,
  sizes: ["1x1", "2x1", "1x2", "2x2"],
  defaultSize: "1x1",
  actions: [
    {
      id: "clear",
      label: "Effacer le texte",
      icon: Eraser,
      placement: "menu",
      onClick: (blockContext) => blockContext.setState({ text: "" }),
    },
  ],
});
