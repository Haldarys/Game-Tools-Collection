import { useEffect, useRef, useState } from "react";
import { Copy, Hash, RotateCcw } from "lucide-react";
import defineBlock from "./defineBlock";
import clsx from "clsx";

const COUNTER_STEPS = [1, 2, 5, 10]; // à rendre configurable

export default function CounterBlock({ state, setState }) {
  const value = state.value ?? 0;
  const history = Array.isArray(state.history) ? state.history : [];
  const valueBeforeEdit = useRef();
  const cancelValueEdit = useRef(false);
  const [pendingRestore, setPendingRestore] = useState(null);

  const saveHistory = (nextValue, previousValue) => {
    const change = nextValue - previousValue;
    const operator = change >= 0 ? "+" : "−";
    const calculation = `${previousValue} ${operator} ${Math.abs(change)} =`;
    setState({
      history: [{ value: nextValue, calculation }, ...history].slice(0, 20),
    });
  };

  const updateValue = (change) => {
    setState({ value: parseFloat(change.target.value) });
  };

  const add = (change) => {
    const nextValue = value + change;
    saveHistory(nextValue, value);
    setState({ value: nextValue });
  };

  // # Reset la restauration d'une valeur d'historique au clic ailleurs sur l'écran
  useEffect(() => {
    if (!pendingRestore) return;

    const resetPendingRestoreOnOutsideClick = (clickEvent) => {
      if (!clickEvent.target.closest?.("[data-history-index]")) {
        setPendingRestore(null);
      }
    };

    document.addEventListener("click", resetPendingRestoreOnOutsideClick);
    return () => document.removeEventListener("click", resetPendingRestoreOnOutsideClick);
  }, [pendingRestore]);

  const renderStepButtons = (sign) =>
    COUNTER_STEPS.map((step) => (
      <button
        key={step}
        className={clsx("btn text-[max(12px,5.5cqmin)]", sign > 0 ? "btn-primary" : "btn-danger")}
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
            className="hide-number-arrows h-full min-h-0 min-w-0 flex-1 text-[min(30cqh,24cqw)] font-semibold text-center tabular-nums focus:outline-violet-400"
            value={value}
            onChange={updateValue}
            onFocus={() => {
              valueBeforeEdit.current = value;
              cancelValueEdit.current = false;
            }}
            onBlur={() => {
              if (cancelValueEdit.current) {
                cancelValueEdit.current = false;
                valueBeforeEdit.current = undefined;
                return;
              }

              // # Modifie le state lorsqu'on relache l'input
              const nextValue = value === "" || isNaN(value) ? 0 : value;
              if (valueBeforeEdit.current !== undefined && valueBeforeEdit.current !== nextValue) {
                saveHistory(nextValue, valueBeforeEdit.current);
              }
              valueBeforeEdit.current = undefined;
              if (value === "" || isNaN(value)) setState({ value: nextValue });
            }}
            onKeyDown={(keyEvent) => {
              if (keyEvent.key === "Enter") {
                keyEvent.preventDefault();
                keyEvent.currentTarget.blur();
              }

              if (keyEvent.key === "Escape") {
                keyEvent.preventDefault();
                cancelValueEdit.current = true;
                if (valueBeforeEdit.current !== undefined) {
                  setState({ value: valueBeforeEdit.current });
                }
                keyEvent.currentTarget.blur();
              }
            }}
          />
          <aside className="flex h-full w-1/3 min-h-0 min-w-0 flex-col border-l border-slate-200 p-[2cqmin] dark:border-slate-800 2xl:w-1/4">
            <ol className="mt-2 min-h-0 flex-1 space-y-1 md:space-y-2 overflow-y-auto select-none">
              {history.length === 0 ? (
                <li className="text-center text-[max(9px,2.8cqw)] text-slate-400">Aucune valeur</li>
              ) : (
                history.map((historyEntry, index) => {
                  return (
                    <li
                      key={index}
                      className={clsx(
                        "rounded-md px-1.5 py-1.5",
                        pendingRestore?.index === index
                          ? "bg-slate-200 dark:bg-slate-700"
                          : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800",
                      )}
                    >
                      <div
                        className="flex items-baseline justify-center gap-1 tabular-nums leading-none font-semibold"
                        data-history-index={index}
                        onClick={() => {
                          // # Restauration de la valeur en 2 clics
                          if (pendingRestore?.index === index) {
                            setState({ value: pendingRestore.value });
                            setPendingRestore(null);
                            return;
                          }
                          setPendingRestore({ value: historyEntry.value, index });
                        }}
                      >
                        {historyEntry.calculation && (
                          <span className="min-w-0 truncate text-xs font-normal text-slate-500 dark:text-slate-400">
                            {historyEntry.calculation}
                          </span>
                        )}
                        <span className="shrink-0">{historyEntry.value}</span>
                        {pendingRestore?.index === index ? <RotateCcw size={12} /> : ""}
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
