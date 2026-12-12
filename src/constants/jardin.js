export const SCENE_WIDTH = 720;
export const SCENE_HEIGHT = 1454;

export const COLS = 12;
export const ROWS = 18;

export const VALID_CELLS = [
  [3, 10],
  [5, 10],
  [7, 10],
  [9, 10],
  [3, 12],
  [5, 12],
  [7, 12],
  [9, 12],
];

export const PLANT_WIDTH_PCT = 16;
export const POT_WIDTH_RATIO = 0.69
export const FLOWER_WIDTH_RATIO = 0.9;
export const FLOWER_OVERLAP = 0.25;

export const FLOWER_VISIBLE_WIDTH_RATIO = 221 / 256;
export const FLOWER_VISIBLE_CENTER_OFFSET_RATIO = 3.125 / 256;
export const POT_VISIBLE_SIZE_RATIO = 24 / 32;
export const POT_VISIBLE_BOTTOM_PADDING_RATIO = 3 / 32;

export const DEBUG_GRID = false;

export function cellToPercent([col, row]) {
  const repisaSuperior = row === 10;

  return {
    x: repisaSuperior ? col / COLS : (col + 0.2) / COLS,
    y: repisaSuperior ? (row + 0.7) / ROWS : (row + 1) / ROWS,
  };
}
