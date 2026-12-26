import clsx from "clsx";
import d4Shape from "./shapes/d4.svg";
import d6Shape from "./shapes/d6.svg";
import d8Shape from "./shapes/d8.svg";
import d10Shape from "./shapes/d10.svg";
import d12Shape from "./shapes/d12.svg";
import d20Shape from "./shapes/d20.svg";
import d100Shape from "./shapes/d100.svg";

const diceImages = {
  D4: d4Shape,
  D6: d6Shape,
  D8: d8Shape,
  D10: d10Shape,
  D12: d12Shape,
  D20: d20Shape,
  D100: d100Shape,
  "D?": d6Shape,
};

/**
 * Renders a die silhouette with a centered label.
 * @param {string} name
 * @param {string|number} value
 * @param {boolean} rolling
 * @param {string} className
 * @returns {Object}
 */
export default function DiceFace({ name, value, rolling = false, className = "" }) {
  const diceImage = diceImages[name] ?? d6Shape;

  return (
    <span
      className={clsx(
        "@container relative inline-flex aspect-square items-center justify-center",
        className,
      )}
      aria-hidden="true"
    >
      <img
        src={diceImage}
        alt=""
        draggable="false"
        className="absolute inset-0 h-full w-full select-none"
      />
      <span
        className={clsx(
          "absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 text-[clamp(8px,30cqw,24px)] font-semibold leading-none tabular-nums transition-colors",
          name === "D4" && "top-[55%]",
          rolling ? "text-violet-500 dark:text-violet-300" : "text-slate-900",
        )}
      >
        {value}
      </span>
    </span>
  );
}
