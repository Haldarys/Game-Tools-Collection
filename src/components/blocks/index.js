// Registre agrégateur des définitions exportées par chaque composant de bloc.
import { clockDefinition } from "./ClockBlock";
import { counterDefinition } from "./CounterBlock";
import { diceDefinition } from "./DiceBlock";
import { fingerSelectorDefinition } from "./FingerSelectorBlock";
import { noteDefinition } from "./NoteBlock";
import { pointsCounterDefinition } from "./PointsCounterBlock";
import { timerDefinition } from "./TimerBlock";

const blockDefinitions = [
  counterDefinition,
  noteDefinition,
  clockDefinition,
  diceDefinition,
  pointsCounterDefinition,
  fingerSelectorDefinition,
  timerDefinition,
];

export const BLOCK_TYPES = Object.fromEntries(
  blockDefinitions.map((blockDefinition) => {
    return [blockDefinition.type, blockDefinition];
  }),
);
