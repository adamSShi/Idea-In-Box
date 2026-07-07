import { randomUUID } from "node:crypto";

export function createIdea(title) {
  const cleanTitle = title.trim();
  if (!cleanTitle) {
    throw new Error("想法不能是空白。\n");
  }

  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    title: cleanTitle,
    notes: [],
    createdAt: now,
    updatedAt: now,
  };
}
