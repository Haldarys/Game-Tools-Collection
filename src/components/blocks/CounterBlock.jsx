import { useRef } from "react";
import { Copy, Hash } from "lucide-react";
import defineBlock from "./defineBlock";

const COUNTER_STEPS = [1, 2, 5, 10]; // à rendre configurable

export default function CounterBlock({ state, setState }) {
  const value = state.value ?? 0;
  const history = Array.isArray(state.history) ? state.history : [];
  const valueBeforeEdit = useRef();

  const saveHistory = (historicalValue) => {
    setState({ history: [historicalValue, ...history].slice(0, 20) });
  };

  const updateValue = (change) => {
    setState({ value: parseFloat(change.target.value) });
  };

  const add = (change) => {
    saveHistory(value);
    setState({ value: value + change });
  };

  const renderStepButtons = (sign) =>
    COUNTER_STEPS.map((step) => (
      <button
        key={step}
        className={`btn text-[max(12px,5.5cqmin)] ${sign > 0 ? "btn-primary" : "btn-danger"}`}
        onClick={() => add(sign * step)}
      >
        {sign > 0 ? "+" : "−"}
        {step}
      </button>
    ));

  return (
    <div className="@container-size h-full">
      <div className="flex h-full flex-col items-center gap-[3cqmin] p-[4cqmin]">
        <div className="flex min-h-0 w-full flex-1">
          <input
            type="number"
            className="hide-number-arrows h-full min-h-0 min-w-0 flex-1 text-[min(30cqh,24cqw)] font-semibold text-center tabular-nums"
            value={value}
            onChange={updateValue}
            onFocus={() => {
              valueBeforeEdit.current = value;
            }}
            onBlur={() => {
              if (valueBeforeEdit.current !== undefined && valueBeforeEdit.current !== value) {
                saveHistory(valueBeforeEdit.current);
              }
              valueBeforeEdit.current = undefined;
              if (value === "" || isNaN(value)) setState({ value: 0 });
            }}
          />
          <aside className="flex h-full w-1/3 min-h-0 min-w-0 flex-col border-l border-slate-200 p-[2cqmin] dark:border-slate-800 2xl:w-1/5">
            <ol className="mt-2 min-h-0 flex-1 space-y-1 md:space-y-2 overflow-y-auto">
              {history.length === 0 ? (
                <li className="text-center text-[max(9px,2.8cqw)] text-slate-400">Aucune valeur</li>
              ) : (
                history.map((value, index) => {
                  return (
                    <li
                      key={index}
                      className="rounded-md bg-slate-100 px-1.5 py-1.5 dark:bg-slate-800"
                    >
                      <div className="flex items-baseline justify-center gap-1 tabular-nums leading-none font-semibold">
                        {value}
                      </div>
                    </li>
                  );
                })
              )}
            </ol>
          </aside>
        </div>

        <div className="grid w-full grid-cols-4 gap-[2cqmin]">{renderStepButtons(1)}</div>
        <div className="grid w-full grid-cols-4 gap-[2cqmin]">{renderStepButtons(-1)}</div>
        <button
          className="btn btn-neutral w-full text-[max(12px,4.5cqmin)]"
          onClick={() => setState({ value: 0, history: [] })}
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export const counterDefinition = defineBlock({
  type: "counter",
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
});
