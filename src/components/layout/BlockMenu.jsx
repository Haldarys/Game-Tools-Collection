import { useEffect, useRef } from "react";
import { BLOCK_TYPES } from "../blocks";

const MENU_POSITIONS = {
  center: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
  up: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2",
};

// Popover sur PC, bottom sheet sur mobile.
export default function BlockMenu({
  onSelectBlockType,
  onClose,
  isMobile,
  menuPlacement = "center",
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    const closeOnOutsidePointerDown = (pointerEvent) => {
      if (!menuRef.current?.contains(pointerEvent.target)) onClose();
    };

    document.addEventListener("pointerdown", closeOnOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointerDown);
  }, []);

  const blockTypeOptions = Object.entries(BLOCK_TYPES).map(([blockType, blockDefinition]) => {
    const disabled = blockDefinition.disabled || (blockDefinition.mobileOnly && !isMobile);

    return (
      <button
        key={blockType}
        className="menu-item py-2"
        disabled={disabled}
        onClick={() => onSelectBlockType(blockType)}
      >
        {blockDefinition.icon && <blockDefinition.icon size={16} />}
        {blockDefinition.label}
        {!isMobile && blockDefinition.mobileOnly && " (Mobile uniquement)"}
      </button>
    );
  });

  if (isMobile) {
    return (
      <div className="fixed inset-0 z-50 grid items-end bg-slate-900/40">
        <div ref={menuRef} className="menu min-w-0 rounded-b-none rounded-t-2xl p-3 pb-8">
          <div className="px-2.5 pb-2 text-xs font-medium text-slate-400">Ajouter un bloc</div>
          {blockTypeOptions}
        </div>
      </div>
    );
  }

  return (
    <div ref={menuRef} className={`menu absolute z-40 ${MENU_POSITIONS[menuPlacement]}`}>
      {blockTypeOptions}
    </div>
  );
}
