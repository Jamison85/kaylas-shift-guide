import { resolveTubeNote } from "../till/tube-notes.js";

export const emptyDispatchHistory = [];
const recentLimit = 6;

export function normalizeDispatchHistory(value) {
  if (!Array.isArray(value)) return emptyDispatchHistory;
  return value.filter(item => Number.isInteger(item?.noteIndex) && Boolean(resolveTubeNote(item))
    && Number.isFinite(item.receivedAt) && item.receivedAt > 0 && item.receivedAt <= 8640000000000000)
    .slice(0, recentLimit);
}
