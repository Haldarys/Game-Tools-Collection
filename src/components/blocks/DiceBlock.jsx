import { useEffect, useRef, useState } from "react";
import { Dices } from "lucide-react";
import defineBlock from "./defineBlock";
import clsx from "clsx";

const DEFAULT_DICE_DURATION = 1.5;

const inputClasses =
  "w-full min-w-0 rounded-lg bg-slate-100 px-2 py-1 text-slate-800 outline-none dark:bg-slate-800 dark:text-slate-100";

export default function DiceBlock({ state, setState }) {
  const [displayedValue, setDisplayedValue] = useState(state.last ?? "?");
  const [rolling, setRolling] = useState(false);
  const rollIntervalRef = useRef();
  const rollTimeoutRef = useRef();

  useEffect(
    () => () => {
      clearInterval(rollIntervalRef.current);
      clearTimeout(rollTimeoutRef.current);
    },
    [],
  );

  // # CALLBACKS
  const updateMinimumValue = (changeEvent) => {
    const newValue = parseInt(changeEvent.target.value);
    if (state.max <= newValue) setState({ max: Math.max(1, newValue + 1) });
    setState({ min: Math.max(0, newValue) });
  };
  const updateMaximumValue = (changeEvent) => {
    const newValue = parseInt(changeEvent.target.value);
    if (state.min >= newValue) setState({ min: Math.max(0, newValue - 1) });
    setState({ max: Math.max(1, newValue) });
  };

  const roll = () => {
    if (rolling) return;

    const minimumValue = state.min === 0 ? 0 : state.min || 1;
    const maximumValue = state.max || 6;
    const durationSeconds = Math.min(30, Math.max(0.5, parseFloat(state.duration) || 2));

    const generateRandomValue = () =>
      Math.floor(Math.random() * (maximumValue - minimumValue + 1)) + minimumValue;

    setRolling(true);

    rollIntervalRef.current = setInterval(() => setDisplayedValue(generateRandomValue()), 60);
    rollTimeoutRef.current = setTimeout(() => {
      clearInterval(rollIntervalRef.current);
      const result = generateRandomValue();
      setDisplayedValue(result);
      setState({ last: result });
      setRolling(false);
    }, durationSeconds * 1000);
  };

  return (
    <div className="@container-size h-full">
      <div className="flex h-full flex-col items-center gap-[3cqmin] p-[4cqmin]">
        <div
          className={clsx(
            "flex min-h-0 flex-1 items-center justify-center text-[min(34cqh,26cqw)] font-semibold tabular-nums transition-colors",
            rolling && "text-violet-500 dark:text-violet-300",
          )}
        >
          {displayedValue}
        </div>
        <div className="flex w-full gap-[2cqmin] text-[max(11px,4cqmin)]">
          <label className="flex flex-1 gap-1 text-slate-500">
            <div className="flex flex-col">
              De
              <input
                className={inputClasses}
                type="number"
                min="0"
                value={state.min ?? 1}
                disabled={rolling}
                onChange={updateMinimumValue}
              />
            </div>
            <div className="flex flex-col">
              à
              <input
                className={inputClasses}
                type="number"
                min="1"
                value={state.max ?? 6}
                disabled={rolling}
                onChange={updateMaximumValue}
              />
            </div>
          </label>
          <label className="flex flex-1 flex-col gap-1 text-slate-500">
            Durée (s)
            <input
              className={inputClasses}
              type="number"
              min="0.5"
              step="0.5"
              value={state.duration ?? DEFAULT_DICE_DURATION}
              disabled={rolling}
              onChange={(changeEvent) => setState({ duration: changeEvent.target.value })}
            />
          </label>
        </div>
        <button
          className="btn btn-primary flex w-full items-center justify-center gap-2"
          disabled={rolling}
          onClick={roll}
        >
          <Dices size={18} />
          Lancer
        </button>
      </div>
    </div>
  );
}

export const diceDefinition = defineBlock({
  type: "dice",
  label: "Dé",
  icon: Dices,
  component: DiceBlock,
  sizes: ["1x1", "2x2"],
  defaultSize: "1x1",
});
