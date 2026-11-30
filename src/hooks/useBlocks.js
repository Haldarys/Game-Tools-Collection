import { useEffect, useState } from "react";
import { BLOCK_TYPES } from "../components/blocks";
import {
  CONFIG,
  drop,
  getFreeCells,
  getGridDimensions,
  getMinGridDimensions,
  parseSize,
  place,
  readOrder,
} from "../lib/layout";

const BLOCKS_STORAGE_KEY = "game-tools-collection-v1";

const createBlockId = () => Math.random().toString(36).slice(2, 9);

/**
 * Loads saved blocks or returns the default counter block.
 * @returns {Array}
 */
const getInitialBlocks = () => {
  try {
    const savedBlocks = JSON.parse(localStorage.getItem(BLOCKS_STORAGE_KEY));
    if (
      Array.isArray(savedBlocks) &&
      savedBlocks.length &&
      savedBlocks.every((block) => BLOCK_TYPES[block.type])
    ) {
      return savedBlocks;
    }
  } catch {}
  return [{ id: createBlockId(), type: "counter", x: 0, y: 0, w: 1, h: 1, data: {} }];
};

/**
 * Manages persisted blocks and exposes actions to update them.
 */
export default function useBlocks() {
  const [blocks, setBlocks] = useState(getInitialBlocks);
  const [undoState, setUndoState] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(BLOCKS_STORAGE_KEY, JSON.stringify(blocks));
    } catch {}
  }, [blocks]);
  useEffect(() => {
    if (!undoState) return;
    const undoTimeout = setTimeout(() => setUndoState(null), CONFIG.undoDurationMs);
    return () => clearTimeout(undoTimeout);
  }, [undoState]);

  /**
   * Adds a block at the requested position or the first available cell.
   * @param {string} blockType
   * @param {Object} [requestedPosition]
   * @returns {void}
   */
  const add = (blockType, requestedPosition) => {
    const { w, h } = parseSize(BLOCK_TYPES[blockType].defaultSize);
    const currentGridDimensions = getGridDimensions(blocks);
    const nextBlockCountDimensions = getMinGridDimensions(blocks.length + 1);
    const gridDimensions = {
      cols: Math.max(currentGridDimensions.cols, nextBlockCountDimensions.cols),
      rows: Math.max(currentGridDimensions.rows, nextBlockCountDimensions.rows),
    };
    const position = requestedPosition ||
      getFreeCells(blocks, gridDimensions)[0] || { x: 0, y: gridDimensions.rows };
    const newBlock = {
      id: createBlockId(),
      type: blockType,
      w,
      h,
      data: {},
      appearance: { color: "" },
      ...position,
    };
    setBlocks((currentBlocks) => place([...currentBlocks, newBlock], newBlock.id, position));
  };

  /**
   * Removes a block and saves the previous block list for undo.
   * @param {string} id
   * @returns {void}
   */
  const remove = (id) => {
    if (blocks.length <= 1) return;
    setUndoState({ blocks });
    setBlocks((currentBlocks) => currentBlocks.filter((block) => block.id !== id));
  };

  /**
   * Resizes a block and places any blocks displaced by the new size.
   * @param {string} id
   * @param {string} newSize
   * @returns {void}
   */
  const resize = (id, newSize) => {
    setBlocks((currentBlocks) => place(currentBlocks, id, parseSize(newSize)));
  };

  /**
   * Moves a block to a target cell when the placement is valid.
   * @param {string} id
   * @param {Object} targetCell
   * @returns {void}
   */
  const move = (id, targetCell) => {
    setBlocks((currentBlocks) => drop(currentBlocks, id, targetCell) || currentBlocks);
  };

  /**
   * Moves a block one position in reading order.
   * @param {string} id
   * @param {number} direction
   * @returns {void}
   */
  const step = (id, direction) => {
    const orderedBlocks = readOrder(blocks);
    const currentBlockIndex = orderedBlocks.findIndex((block) => block.id === id);
    const adjacentBlock = orderedBlocks[currentBlockIndex + direction];
    if (adjacentBlock) {
      setBlocks((currentBlocks) =>
        place(currentBlocks, id, { x: adjacentBlock.x, y: adjacentBlock.y }),
      );
    }
  };

  /**
   * Merges a partial state update into a block's data.
   * @param {string} id
   * @param {Object} statePatch
   * @returns {void}
   */
  const setData = (id, statePatch) => {
    setBlocks((currentBlocks) =>
      currentBlocks.map((block) =>
        block.id === id ? { ...block, data: { ...block.data, ...statePatch } } : block,
      ),
    );
  };

  /**
   * Merges a partial state update into a block's appearance data.
   * @param {string} id
   * @param {Object} appearancePatch
   * @returns {void}
   */
  const setAppearance = (id, appearancePatch) => {
    setBlocks((currentBlocks) =>
      currentBlocks.map((block) =>
        block.id === id
          ? {
              ...block,
              appearance: { ...(block.appearance || {}), ...appearancePatch },
            }
          : block,
      ),
    );
  };

  /**
   * Restores the block list saved before the last removal.
   * @returns {void}
   */
  const undoRemove = () => {
    setBlocks(undoState.blocks);
    setUndoState(null);
  };

  return {
    blocks,
    undo: undoState,
    add,
    remove,
    resize,
    move,
    step,
    setData,
    setAppearance,
    undoRemove,
  };
}
