import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

import { VALID_CELLS } from "../constants/jardin";

function getAssignmentsKey(userId) {
  return `flowersapp.garden-assignments.${userId}`;
}

function getWebStorage() {
  if (typeof globalThis.localStorage === "undefined") {
    throw new Error("El almacenamiento local no está disponible.");
  }

  return globalThis.localStorage;
}

export async function readGardenAssignments(userId) {
  const key = getAssignmentsKey(userId);
  const serialized =
    Platform.OS === "web"
      ? getWebStorage().getItem(key)
      : await SecureStore.getItemAsync(key);

  if (serialized === null) return {};

  let assignments;
  try {
    assignments = JSON.parse(serialized);
  } catch {
    throw new Error("Las ubicaciones guardadas del jardín no son válidas.");
  }

  if (
    !assignments ||
    typeof assignments !== "object" ||
    Array.isArray(assignments)
  ) {
    throw new Error("Las ubicaciones guardadas del jardín no son válidas.");
  }

  return assignments;
}

export async function writeGardenAssignments(userId, assignments) {
  const key = getAssignmentsKey(userId);
  const serialized = JSON.stringify(assignments);

  if (Platform.OS === "web") {
    getWebStorage().setItem(key, serialized);
    return;
  }

  await SecureStore.setItemAsync(key, serialized);
}

function cellKey(cell) {
  return `${cell[0]},${cell[1]}`;
}

export function reconcileGardenAssignments(
  plantIds,
  savedAssignments,
  random = Math.random,
) {
  const validCells = new Map(VALID_CELLS.map((cell) => [cellKey(cell), cell]));
  const occupiedCells = new Set();
  const assignments = {};

  // Conserva una ubicación válida y única para cada planta que sigue plantada.
  for (const plantId of plantIds) {
    const savedCell = savedAssignments[plantId];
    if (!Array.isArray(savedCell) || savedCell.length !== 2) continue;

    const cell = validCells.get(cellKey(savedCell));
    if (!cell || occupiedCells.has(cellKey(cell))) continue;

    assignments[plantId] = cell;
    occupiedCells.add(cellKey(cell));
  }

  // Asigna al azar solo las plantas nuevas; las celdas ocupadas no se repiten.
  for (const plantId of plantIds) {
    if (assignments[plantId]) continue;

    const availableCells = VALID_CELLS.filter(
      (cell) => !occupiedCells.has(cellKey(cell)),
    );
    if (availableCells.length === 0) break;

    const randomIndex = Math.min(
      availableCells.length - 1,
      Math.floor(random() * availableCells.length),
    );
    const cell = availableCells[randomIndex];
    assignments[plantId] = cell;
    occupiedCells.add(cellKey(cell));
  }

  return assignments;
}
