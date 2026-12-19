import { useEffect, useRef, useState } from "react";
import { BLOCK_COLORS } from "../../lib/blockColors";
import clsx from "clsx";

const directionClasses = {
  left: "right-0",
  right: "left-0",
};

export default function ColorSelectionMenu({
  icon: Icon,
  label = "Plus d’actions",
  direction = "left",
  currentColor,
  onSelectColor,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const selectedColor = BLOCK_COLORS.find((color) => color.id === currentColor);
  const directionClass = directionClasses[direction] || directionClasses.right;

  useEffect(() => {
    if (!open) return;

    const closeOnOutsidePointerDown = (pointerEvent) => {
      if (!menuRef.current?.contains(pointerEvent.target)) setOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointerDown);
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        className="icon-button"
        aria-label={label}
        aria-expanded={open}
        title={label}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Icon size={16} />
      </button>
      {open && (
        <div className={`color-menu absolute ${directionClass} top-full z-30 mt-1`}>
          {BLOCK_COLORS.map((color) => {
            const isSelected = selectedColor?.id === color.id;

            return (
              <button
                key={color.id}
                type="button"
                className={clsx(
                  `color-menu-item ${color.swatchClassName}`,
                  isSelected && `outline-2 outline-offset-2 ${color.outlineClassName}`,
                )}
                title={color.label}
                aria-label={color.label}
                aria-pressed={isSelected}
                onClick={() => onSelectColor(color.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
