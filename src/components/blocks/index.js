// Registre agrégateur des définitions exportées par chaque composant de bloc.
import { clockDefinition } from "./ClockBlock";
import { counterDefinition } from "./CounterBlock";
import { diceDefinition } from "./DiceBlock";
import { noteDefinition } from "./NoteBlock";

const blockDefinitions = [counterDefinition, noteDefinition, clockDefinition, diceDefinition];

export const BLOCK_TYPES = Object.fromEntries(
  blockDefinitions.map((blockDefinition) => {
    return [blockDefinition.type, blockDefinition];
  }),
);
