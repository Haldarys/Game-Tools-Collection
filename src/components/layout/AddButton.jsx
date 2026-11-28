import { useState } from "react";
import { Plus } from "lucide-react";
import BlockMenu from "./BlockMenu";

export default function AddButton({
  onSelectBlockType,
  isMobile,
  menuPlacement,
  className = "",
  style,
  large,
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`relative ${className}`} style={style}>
      <button
        aria-label="Ajouter un bloc"
        onClick={() => setOpen(true)}
        className="grid h-full w-full place-items-center rounded-2xl border-2 border-dashed border-slate-300 text-slate-400 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-500 dark:border-slate-700 dark:hover:border-violet-400/40 dark:hover:bg-violet-400/10 dark:hover:text-violet-300"
      >
        <Plus size={large ? 44 : 24} />
      </button>

      {open && (
        <BlockMenu
          isMobile={isMobile}
          menuPlacement={menuPlacement}
          onClose={() => setOpen(false)}
          onSelectBlockType={(blockType) => {
            setOpen(false);
            onSelectBlockType(blockType);
          }}
        />
      )}
    </div>
  );
}
