// Tous les seuils du layout sont ici.
export const CONFIG = {
  mobileQuery: "(max-width: 767px)",
  maxFitBlocks: 12, // au-delà : taille minimale + scroll (PC)
  minScrollableRowHeight: "28vh", // hauteur de ligne en mode scroll (PC)
  mobileRowHeight: "28vh", // hauteur d’une unité de bloc sur mobile (à partir de 3 blocs)
  undoDurationMs: 3000,
};

/**
 * Parses a block size into width and height.
 * @param {string} blockSize
 * @returns {Object}
 */
export const parseSize = (blockSize) => {
  const [w, h] = blockSize.split("x").map(Number);
  return { w, h };
};

/**
 * Gets the minimum grid dimensions for a block count. 1, 2, 2×2, 3×2, 3×3, then 3 columns
 * @param {number} blockCount
 * @returns {Object}
 */
export const getMinGridDimensions = (blockCount) => {
  return blockCount <= 1
    ? { cols: 1, rows: 1 }
    : blockCount === 2
      ? { cols: 2, rows: 1 }
      : blockCount <= 4
        ? { cols: 2, rows: 2 }
        : blockCount <= 6
          ? { cols: 3, rows: 2 }
          : blockCount <= 9
            ? { cols: 3, rows: 3 }
            : { cols: 4, rows: Math.ceil(blockCount / 4) };
};

/**
 * Checks whether two blocks overlap.
 * @param {Object} firstBlock
 * @param {Object} secondBlock
 * @returns {boolean}
 */
const blocksOverlap = (firstBlock, secondBlock) => {
  return (
    firstBlock.x < secondBlock.x + secondBlock.w &&
    secondBlock.x < firstBlock.x + firstBlock.w &&
    firstBlock.y < secondBlock.y + secondBlock.h &&
    secondBlock.y < firstBlock.y + firstBlock.h
  );
};

/**
 * Returns blocks sorted by reading order.
 * @param {Array} blocks
 * @returns {Array}
 */
export const readOrder = (blocks) => {
  return [...blocks].sort(
    (firstBlock, secondBlock) => firstBlock.y - secondBlock.y || firstBlock.x - secondBlock.x,
  );
};

/**
 * Gets grid dimensions that fit all blocks.
 * @param {Array} blocks
 * @returns {Object}
 */
export function getGridDimensions(blocks) {
  const baseDimensions = getMinGridDimensions(blocks.length);
  return {
    cols: Math.max(baseDimensions.cols, ...blocks.map((block) => block.x + block.w)),
    rows: Math.max(baseDimensions.rows, ...blocks.map((block) => block.y + block.h)),
  };
}

/**
 * Returns the unoccupied cells in the grid.
 * @param {Array} blocks
 * @param {Object} [gridDimensions]
 * @returns {Array}
 */
export function getFreeCells(blocks, gridDimensions = getGridDimensions(blocks)) {
  const availableCells = [];
  for (let y = 0; y < gridDimensions.rows; y++) {
    for (let x = 0; x < gridDimensions.cols; x++) {
      if (!blocks.some((block) => blocksOverlap(block, { x, y, w: 1, h: 1 }))) {
        availableCells.push({ x, y });
      }
    }
  }
  return availableCells;
}

/**
 * Places a block and shifts any overlapping blocks by reading order.
 * @param {Array} blocks
 * @param {string} blockId
 * @param {Object} blockChanges
 * @returns {Array}
 */
export function place(blocks, blockId, blockChanges) {
  const anchoredBlock = { ...blocks.find((block) => block.id === blockId), ...blockChanges };
  const columnCount = Math.max(
    getGridDimensions(blocks).cols,
    anchoredBlock.x + anchoredBlock.w,
    ...blocks.map((block) => block.w),
  );
  const placedBlocks = [anchoredBlock];
  for (const block of readOrder(blocks.filter((block) => block.id !== blockId))) {
    const candidateBlock = { ...block };
    while (
      candidateBlock.x + candidateBlock.w > columnCount ||
      placedBlocks.some((placedBlock) => blocksOverlap(candidateBlock, placedBlock))
    ) {
      candidateBlock.x++;
      if (candidateBlock.x + candidateBlock.w > columnCount) {
        candidateBlock.x = 0;
        candidateBlock.y++;
      }
    }
    placedBlocks.push(candidateBlock);
  }
  return blocks.map((block) => placedBlocks.find((placedBlock) => placedBlock.id === block.id));
}

/**
 * Moves or swaps a block when the target placement is valid.
 * @param {Array} blocks
 * @param {string} blockId
 * @param {Object} targetCell
 * @returns {Array|null}
 */
export function drop(blocks, blockId, targetCell) {
  const movingBlock = blocks.find((block) => block.id === blockId);
  const { cols, rows } = getGridDimensions(blocks);
  const canPlaceBlock = (candidateBlock, otherBlocks) =>
    candidateBlock.x >= 0 &&
    candidateBlock.y >= 0 &&
    candidateBlock.x + candidateBlock.w <= cols &&
    candidateBlock.y + candidateBlock.h <= rows &&
    !otherBlocks.some((otherBlock) => blocksOverlap(otherBlock, candidateBlock));
  const targetBlock = blocks.find(
    (block) => block.id !== blockId && blocksOverlap(block, { ...targetCell, w: 1, h: 1 }),
  );
  if (!targetBlock) {
    const movedBlock = { ...movingBlock, ...targetCell };
    return canPlaceBlock(
      movedBlock,
      blocks.filter((block) => block.id !== blockId),
    )
      ? blocks.map((block) => (block.id === blockId ? movedBlock : block))
      : null;
  }
  const movingBlockAtTarget = { ...movingBlock, x: targetBlock.x, y: targetBlock.y };
  const targetBlockAtOrigin = { ...targetBlock, x: movingBlock.x, y: movingBlock.y };
  const otherBlocks = blocks.filter((block) => block.id !== blockId && block.id !== targetBlock.id);
  if (
    !canPlaceBlock(movingBlockAtTarget, [...otherBlocks, targetBlockAtOrigin]) ||
    !canPlaceBlock(targetBlockAtOrigin, [...otherBlocks, movingBlockAtTarget])
  ) {
    return null;
  }
  return blocks.map((block) =>
    block.id === blockId
      ? movingBlockAtTarget
      : block.id === targetBlock.id
        ? targetBlockAtOrigin
        : block,
  );
}
