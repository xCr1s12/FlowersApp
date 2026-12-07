// Dimensiones del archivo src/assets/fondo/Jardin.jpeg (720 x 1454).
export const SCENE_WIDTH = 720;
export const SCENE_HEIGHT = 1454;

// La grilla pertenece a la ilustración, no al tamaño de la pantalla.
export const COLS = 12;
export const ROWS = 18;

// Centros aproximados de los ocho huecos visibles en Jardin.jpeg.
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

// Ancho de la composición completa; los ratios siguientes usan esta medida.
export const PLANT_WIDTH_PCT = 16;
export const POT_WIDTH_RATIO = 0.69
export const FLOWER_WIDTH_RATIO = 0.9;
export const FLOWER_OVERLAP = 0.25;

// Máximo ancho visible medido entre los ocho frames: 221 px de 256 px.
export const FLOWER_VISIBLE_WIDTH_RATIO = 221 / 256;
// Desplazamiento horizontal medio de los límites visibles respecto al frame.
export const FLOWER_VISIBLE_CENTER_OFFSET_RATIO = 3.125 / 256;
// La maceta visible ocupa 24x24 px dentro del PNG de 32x32; quedan 3 px abajo.
export const POT_VISIBLE_SIZE_RATIO = 24 / 32;
export const POT_VISIBLE_BOTTOM_PADDING_RATIO = 3 / 32;

// Muestra todas las celdas numeradas para calibrar VALID_CELLS.
export const DEBUG_GRID = false;

export function cellToPercent([col, row]) {
  const repisaSuperior = row === 10;

  return {
    // En la repisa superior, ubica la maceta entre las dos celdas y a
    // media altura de su fila. Las demás conservan el anclaje original.
    x: repisaSuperior ? col / COLS : (col + 0.2) / COLS,
    y: repisaSuperior ? (row + 0.7) / ROWS : (row + 1) / ROWS,
  };
}
