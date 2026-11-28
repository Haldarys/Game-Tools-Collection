import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

// items : { title } (intitulé de section) ou { label, icon, onClick, disabled, checked }
export default function DropdownMenu({ icon: Icon, items }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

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
        aria-label="Plus d’actions"
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Icon size={16} />
      </button>
      {open && (
        <div className="menu absolute right-0 top-full z-30 mt-1">
          {items.map((item, itemIndex) =>
            item.title ? (
              <div key={itemIndex} className="px-2.5 pb-1 pt-2 text-xs font-medium text-slate-400">
                {item.title}
              </div>
            ) : (
              <button
                key={itemIndex}
                className="menu-item"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
              >
                {item.icon ? <item.icon size={15} /> : <span className="w-[15px]" />}
                <span className="flex-1">{item.label}</span>
                {item.checked && <Check size={14} />}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
