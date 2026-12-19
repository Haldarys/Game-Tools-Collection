import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { BLOCK_TYPES } from "../blocks";
import { BLOCK_COLORS } from "../../lib/blockColors";
import { CONFIG, drop, getFreeCells, getGridDimensions, readOrder } from "../../lib/layout";
import BlockHeader from "./BlockHeader";
import AddButton from "./AddButton";

const GRID_GAP = 12;

export default function BlockGrid({ blocks, blocksApi, isMobile }) {
  const gridRef = useRef(null);
  const [dragState, setDragState] = useState(null); // { id, cell, isValidDrop }
  const blockCount = blocks.length;
  const { cols: columnCount, rows: rowCount } = getGridDimensions(blocks);
  const freeCells = isMobile ? [] : getFreeCells(blocks);
  const showAddButtonStrip = isMobile || freeCells.length === 0;
  const addButtonOnRight = showAddButtonStrip && !isMobile && blockCount === 1;

  // Mobile : une colonne, empilée dans l’ordre de lecture des positions PC
  const orderedBlocks = readOrder(blocks);
  let mobileRowCursor = 0;
  const mobileRowByBlockId = {};
  orderedBlocks.forEach((block) => {
    mobileRowByBlockId[block.id] = mobileRowCursor;
    mobileRowCursor += block.h;
  });

  const gridColumnCount = isMobile ? 1 : columnCount;
  const gridRowCount = isMobile ? mobileRowCursor : rowCount;
  const gridCellCount = gridColumnCount * gridRowCount;
  const maxGridCellsToFit = isMobile ? 3 : CONFIG.maxFitBlocks;
  const gridFitsViewport = gridCellCount <= maxGridCellsToFit;
  const gridRowHeight = gridFitsViewport
    ? "minmax(0,1fr)"
    : `${isMobile ? CONFIG.mobileRowHeight : CONFIG.minScrollableRowHeight}`;
  const gridLayoutStyle = {
    gridTemplateColumns: `repeat(${gridColumnCount},minmax(0,1fr))`,
    gridTemplateRows: `repeat(${gridRowCount},${gridRowHeight})`,
    height: gridFitsViewport ? "100%" : undefined,
  };
  const getGridAreaStyle = (x, y, w, h) => ({
    gridColumn: `${x + 1} / span ${w}`,
    gridRow: `${y + 1} / span ${h}`,
  });

  useEffect(() => {
    if (!dragState) return;
    const draggedBlockId = dragState.id;
    const getCellAtPointer = (pointerEvent) => {
      const gridBounds = gridRef.current.getBoundingClientRect();
      const column = Math.floor(
        (pointerEvent.clientX - gridBounds.left) / ((gridBounds.width + GRID_GAP) / columnCount),
      );
      const row = Math.floor(
        (pointerEvent.clientY - gridBounds.top) / ((gridBounds.height + GRID_GAP) / rowCount),
      );
      return column < 0 || row < 0 || column >= columnCount || row >= rowCount
        ? null
        : { x: column, y: row };
    };
    const handlePointerMove = (pointerEvent) => {
      const targetCell = getCellAtPointer(pointerEvent);
      setDragState({
        id: draggedBlockId,
        cell: targetCell,
        isValidDrop: !!targetCell && !!drop(blocks, draggedBlockId, targetCell),
      });
    };
    const handlePointerUp = (pointerEvent) => {
      const targetCell = getCellAtPointer(pointerEvent);
      if (targetCell && drop(blocks, draggedBlockId, targetCell)) {
        blocksApi.move(draggedBlockId, targetCell);
      }
      setDragState(null);
    };
    const cancelDrag = () => setDragState(null);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", cancelDrag);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", cancelDrag);
    };
  }, [dragState?.id]);

  // Zone d’arrivée surlignée pendant le drag
  let dragPreviewArea = null;
  const draggedBlock = dragState && blocks.find((block) => block.id === dragState.id);
  if (draggedBlock && dragState.cell) {
    const targetCell = dragState.cell;
    const targetBlock = blocks.find(
      (block) =>
        block.id !== draggedBlock.id &&
        targetCell.x >= block.x &&
        targetCell.x < block.x + block.w &&
        targetCell.y >= block.y &&
        targetCell.y < block.y + block.h,
    );
    const previewColumn = targetBlock ? targetBlock.x : targetCell.x;
    const previewRow = targetBlock ? targetBlock.y : targetCell.y;
    dragPreviewArea = getGridAreaStyle(
      previewColumn,
      previewRow,
      Math.max(1, Math.min(draggedBlock.w, columnCount - previewColumn)),
      Math.max(1, Math.min(draggedBlock.h, rowCount - previewRow)),
    );
  }

  return (
    <div
      className={clsx(
        "flex h-dvh gap-3 p-3",
        addButtonOnRight ? "flex-row" : "flex-col",
        dragState && "select-none",
      )}
    >
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">
        <div ref={gridRef} className="grid" style={{ ...gridLayoutStyle, gap: GRID_GAP }}>
          {blocks.map((block) => {
            const blockDefinition = BLOCK_TYPES[block.type];
            const BlockComponent = blockDefinition.component;
            const blockColor = BLOCK_COLORS.find((color) => color.id === block.appearance?.color);
            const blockOrderIndex = orderedBlocks.indexOf(block);
            const blockContext = {
              id: block.id,
              size: `${block.w}x${block.h}`,
              state: block.data,
              appearance: block.appearance,
              setState: (statePatch) => blocksApi.setData(block.id, statePatch),
              setAppearance: (statePatch) => blocksApi.setAppearance(block.id, statePatch),
              setSize: (newSize) => blocksApi.resize(block.id, newSize),
              remove: () => blocksApi.remove(block.id),
            };
            return (
              <section
                key={block.id}
                className={clsx(
                  "card relative flex min-h-0 min-w-0 flex-col",
                  blockColor?.borderClassName || "",
                  dragState?.id === block.id && "opacity-50",
                )}
                style={
                  isMobile
                    ? {
                        gridColumn: 1,
                        gridRow: `${mobileRowByBlockId[block.id] + 1} / span ${block.h}`,
                      }
                    : getGridAreaStyle(block.x, block.y, block.w, block.h)
                }
              >
                <BlockHeader
                  blockDefinition={blockDefinition}
                  blockContext={blockContext}
                  isMobile={isMobile}
                  canDelete={blockCount > 1}
                  blockOrderIndex={blockOrderIndex}
                  blockCount={blockCount}
                  onDragStart={() => setDragState({ id: block.id, cell: null, isValidDrop: false })}
                  onMoveInOrder={(direction) => blocksApi.step(block.id, direction)}
                />
                <div className="relative min-h-0 flex-1">
                  <div className="absolute inset-0 overflow-hidden rounded-b-2xl">
                    <BlockComponent {...blockContext} />
                  </div>
                </div>
              </section>
            );
          })}
          {freeCells.map((freeCell) => (
            <AddButton
              key={`${freeCell.x}-${freeCell.y}`}
              className="min-h-0 min-w-0"
              style={{ gridColumn: freeCell.x + 1, gridRow: freeCell.y + 1 }}
              menuPlacement="center"
              onSelectBlockType={(blockType) => blocksApi.add(blockType, freeCell)}
            />
          ))}
          {dragPreviewArea && (
            <div
              className={`pointer-events-none z-20 rounded-2xl border-2 ${dragState.isValidDrop ? "border-emerald-400 bg-emerald-300/30" : "border-rose-400 bg-rose-300/30"}`}
              style={dragPreviewArea}
            />
          )}
        </div>
      </div>
      {showAddButtonStrip && (
        <AddButton
          large={addButtonOnRight}
          isMobile={isMobile}
          menuPlacement={addButtonOnRight ? "left" : "up"}
          onSelectBlockType={(blockType) => blocksApi.add(blockType)}
          className={addButtonOnRight ? "w-24 shrink-0" : "h-14 shrink-0"}
        />
      )}
    </div>
  );
}
