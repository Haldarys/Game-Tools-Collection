import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, MoreHorizontal, Palette, X } from "lucide-react";
import { BLOCK_COLORS } from "../../lib/blockColors";
import DropdownMenu from "./DropdownMenu";
import ColorSelectionMenu from "./ColorSelectionMenu";
import clsx from "clsx";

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
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const cancelTitleEditRef = useRef(false);
  const appearance = blockContext.appearance || {};
  const blockTitle = blockContext.state.headerTitle?.trim() || blockDefinition.label;
  const selectedColor = BLOCK_COLORS.find((color) => color.id === appearance.color);

  const startEditingTitle = () => {
    cancelTitleEditRef.current = false;
    setTitleDraft(blockContext.state.headerTitle?.trim() || "");
    setIsEditingTitle(true);
  };

  const saveTitle = () => {
    if (cancelTitleEditRef.current) {
      cancelTitleEditRef.current = false;
      return;
    }

    blockContext.setState({ headerTitle: titleDraft.trim() });
    setIsEditingTitle(false);
  };

  const cancelTitleEdit = () => {
    cancelTitleEditRef.current = true;
    setIsEditingTitle(false);
  };

  const barActions = isMobile
    ? []
    : blockDefinition.actions.filter((action) => action.placement === "bar");

  const menuActions = blockDefinition.actions.filter(
    (action) => isMobile || action.placement === "menu",
  );

  const menuItems = [];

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
    <header className="grid h-9 shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] items-center px-1.5">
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
        <ColorSelectionMenu
          icon={Palette}
          label="Choisir la couleur du bloc"
          direction="right"
          currentColor={appearance.color}
          onSelectColor={(colorId) => {
            blockContext.setAppearance({ color: colorId });
          }}
        />
      </div>
      <div className="flex min-w-0 justify-center">
        {isEditingTitle ? (
          <input
            autoFocus
            className="w-full min-w-0 rounded bg-transparent px-1 text-center text-sm outline-violet-400"
            aria-label="Titre du bloc"
            value={titleDraft}
            onChange={(changeEvent) => setTitleDraft(changeEvent.target.value)}
            onBlur={saveTitle}
            onKeyDown={(keyEvent) => {
              if (keyEvent.key === "Enter") {
                keyEvent.preventDefault();
                keyEvent.currentTarget.blur();
              }
              if (keyEvent.key === "Escape") {
                keyEvent.preventDefault();
                cancelTitleEdit();
              }
            }}
          />
        ) : (
          <button
            type="button"
            className={clsx(
              "flex min-w-0 max-w-full items-center justify-center gap-1.5 truncate rounded px-1 text-sm hover:bg-slate-100 dark:hover:bg-slate-800",
              selectedColor?.textClassName || "text-slate-400",
            )}
            aria-label={`Modifier le titre du bloc ${blockTitle}`}
            title="Modifier le titre du bloc"
            onClick={startEditingTitle}
          >
            <blockDefinition.icon size={13} className="shrink-0" />
            <span className="truncate">{blockTitle}</span>
          </button>
        )}
      </div>
      <div className="flex min-w-0 items-center justify-end">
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
