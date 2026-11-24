import type { StudyEvent } from "./types";

export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}
export function isEvent(x: unknown): x is StudyEvent {
  if (!isObject(x) || typeof x.id !== "string" || !uuidPattern.test(x.id) ||
      typeof x.kind !== "string" || !/^[a-zA-Z][\w-]{0,63}$/.test(x.kind) ||
      typeof x.key !== "string" || !x.key.length || x.key.length > 512 ||
      typeof x.at !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(x.at) ||
      !Number.isFinite(Date.parse(x.at)) || !isObject(x.data)) return false;
  try { return new TextEncoder().encode(JSON.stringify(x.data)).byteLength <= 32000; }
  catch { return false; }
}

export function ordered(events: StudyEvent[]) {
  return events.sort((a,b) => Date.parse(a.at) - Date.parse(b.at) || a.id.localeCompare(b.id));
}

export function readBackup(value: unknown): StudyEvent[] {
  const rows = Array.isArray(value) ? value : isObject(value) && Array.isArray(value.records) ? value.records : null;
  if (!rows || rows.length > 100000 || !rows.every(isEvent)) {
    throw Error("Choose a valid Italian Mastery progress backup. The current records are unchanged.");
  }
  return rows;
}
