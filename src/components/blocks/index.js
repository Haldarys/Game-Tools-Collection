// Registre des blocs : pour ajouter un type, créer son composant puis l’ajouter ici.
// sizes : tailles autorisées (LxH) · defaultSize · actions : { id, label, icon, placement: 'bar' | 'menu', onClick(blockContext) }
// Props reçues par chaque bloc : { id, size, state, setState, setSize, remove }
import { Clock, Copy, Dices, Eraser, Hash, StickyNote } from "lucide-react";
import CounterBlock from "./CounterBlock";
import NoteBlock from "./NoteBlock";
import ClockBlock from "./ClockBlock";
import DiceBlock from "./DiceBlock";

const blockDefinitions = {
  counter: {
    label: "Compteur",
    icon: Hash,
    component: CounterBlock,
    sizes: ["1x1"],
    defaultSize: "1x1",
    actions: [
      {
        id: "copy",
        label: "Copier la valeur",
        icon: Copy,
        placement: "bar",
        onClick: (blockContext) =>
          navigator.clipboard?.writeText(String(blockContext.state.value ?? 0)),
      },
    ],
  },
  note: {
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
  },
  clock: {
    label: "Horloge",
    icon: Clock,
    component: ClockBlock,
    sizes: ["1x1", "2x2"],
    defaultSize: "1x1",
  },
  dice: {
    label: "Dé",
    icon: Dices,
    component: DiceBlock,
    sizes: ["1x1", "2x2"],
    defaultSize: "1x1",
  },
};

export const BLOCK_TYPES = Object.fromEntries(
  Object.entries(blockDefinitions).map(([blockType, blockDefinition]) => [
    blockType,
    { type: blockType, actions: [], ...blockDefinition },
  ]),
);
