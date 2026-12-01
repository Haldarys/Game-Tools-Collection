import { Copy, Hash } from "lucide-react";
import defineBlock from "./defineBlock";

const COUNTER_STEPS = [1, 2, 5, 10]; // à rendre configurable

export default function CounterBlock({ state, setState }) {
  const value = state.value ?? 0;

  const updateValue = (change) => setState({ value: parseFloat(change.target.value) });

  const add = (change) => setState({ value: value + change });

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
        <input
          type="number"
          className="hide-number-arrows w-full min-h-0 flex-1 text-[min(30cqh,24cqw)] font-semibold text-center tabular-nums"
          value={value}
          onChange={updateValue}
          onBlur={() => {
            if (value === "" || isNaN(value)) setState({ value: 0 });
          }}
        />
        <div className="grid w-full grid-cols-4 gap-[2cqmin]">{renderStepButtons(1)}</div>
        <div className="grid w-full grid-cols-4 gap-[2cqmin]">{renderStepButtons(-1)}</div>
        <button
          className="btn btn-neutral w-full text-[max(12px,4.5cqmin)]"
          onClick={() => setState({ value: 0 })}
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
