import { ArrowDown, ArrowUp, GripVertical, MoreHorizontal, Palette, X } from "lucide-react";
import { BLOCK_COLORS } from "../../lib/blockColors";
import DropdownMenu from "./DropdownMenu";

export default function BlockHeader({
  blockDefinition,
  blockContext,
  isMobile,
  canDelete,
  blockOrderIndex,
  blockCount,
  onDragStart,
  onMoveInOrder,
}) {
  const appearance = blockContext.appearance || {};
  const selectedColor = BLOCK_COLORS.find((color) => color.id === appearance.color);

  const barActions = isMobile
    ? []
    : blockDefinition.actions.filter((action) => action.placement === "bar");

  const menuActions = blockDefinition.actions.filter(
    (action) => isMobile || action.placement === "menu",
  );

  const menuItems = [];
  const appearanceMenuItems = [
    { title: "Couleur" },
    {
      label: "Aucune",
      onClick: () => blockContext.setAppearance({ color: undefined }),
    },
    ...BLOCK_COLORS.map((color) => ({
      label: color.label,
      className: color.swatchClassName,
      checked: color.id === selectedColor?.id,
      onClick: () => blockContext.setAppearance({ color: color.id }),
    })),
  ];

  if (blockDefinition.sizes.length > 1) {
    menuItems.push({ title: "Taille" });
    blockDefinition.sizes.forEach((availableSize) =>
      menuItems.push({
        label: availableSize.replace("x", "×"),
        checked: availableSize === blockContext.size,
        onClick: () => blockContext.setSize(availableSize),
      }),
    );
  }

  if (menuActions.length) {
    menuItems.push({ title: "Actions" });
    menuActions.forEach((action) =>
      menuItems.push({
        label: action.label,
        icon: action.icon,
        onClick: () => action.onClick(blockContext),
      }),
    );
  }

  if (isMobile) {
    menuItems.push({ title: "Ordre" });
    menuItems.push({
      label: "Monter",
      icon: ArrowUp,
      disabled: blockOrderIndex === 0,
      onClick: () => onMoveInOrder(-1),
    });
    menuItems.push({
      label: "Descendre",
      icon: ArrowDown,
      disabled: blockOrderIndex === blockCount - 1,
      onClick: () => onMoveInOrder(1),
    });
  }

  if (!menuItems.length) {
    menuItems.push({ title: "Aucune option pour ce bloc" });
  }

  return (
    <header className="flex h-9 shrink-0 items-center justify-between px-1.5">
      <div className="flex min-w-0 items-center gap-1">
        {!isMobile && (
          <button
            className="icon-button cursor-grab touch-none active:cursor-grabbing"
            aria-label="Déplacer le bloc"
            title="Déplacer le bloc"
            onPointerDown={(pointerEvent) => {
              pointerEvent.preventDefault();
              onDragStart();
            }}
          >
            <GripVertical size={16} />
          </button>
        )}
        <span
          className={`flex items-center gap-1.5 truncate text-sm ${selectedColor?.textClassName || "text-slate-400"} ${isMobile ? "pl-1.5" : ""}`}
        >
          <blockDefinition.icon size={13} />
          {blockDefinition.label}
        </span>
        <DropdownMenu
          icon={Palette}
          label="Choisir la couleur du bloc"
          items={appearanceMenuItems}
        />
      </div>
      <div className="flex items-center">
        {barActions.map((action) => (
          <button
            key={action.id}
            className="icon-button"
            title={action.label}
            aria-label={action.label}
            onClick={() => action.onClick(blockContext)}
          >
            <action.icon size={15} />
          </button>
        ))}
        <DropdownMenu icon={MoreHorizontal} items={menuItems} />
        <button
          className="icon-button"
          aria-label="Supprimer le bloc"
          title="Supprimer le bloc"
          disabled={!canDelete}
          onClick={blockContext.remove}
        >
          <X size={16} />
        </button>
      </div>
    </header>
  );
}
