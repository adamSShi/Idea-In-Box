import { createIdea } from "./model.js";

export class IdeaService {
  constructor(store) {
    this.store = store;
  }

  async list() {
    const data = await this.store.load();
    return [...data.ideas].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  async catch(title, information = "") {
    const data = await this.store.load();
    const idea = createIdea(title);
    const cleanInformation = information.trim();
    if (cleanInformation) {
      idea.notes.push({ content: cleanInformation, createdAt: new Date().toISOString() });
    }
    data.ideas.push(idea);
    await this.store.save(data);
    return idea;
  }

  async get(id) {
    const data = await this.store.load();
    return data.ideas.find((idea) => idea.id === id) ?? null;
  }

  async focus(id) {
    const data = await this.store.load();
    const idea = requireIdea(data, id);
    data.focusId = idea.id;
    idea.updatedAt = new Date().toISOString();
    await this.store.save(data);
    return idea;
  }

  async post() {
    const data = await this.store.load();
    return data.ideas.find((idea) => idea.id === data.focusId) ?? null;
  }

  async addNote(id, content) {
    const cleanContent = content.trim();
    if (!cleanContent) {
      throw new Error("補充內容不能是空白。\n");
    }

    const data = await this.store.load();
    const idea = requireIdea(data, id);
    idea.notes.push({ content: cleanContent, createdAt: new Date().toISOString() });
    idea.updatedAt = new Date().toISOString();
    await this.store.save(data);
    return idea;
  }

  async delete(id) {
    const data = await this.store.load();
    const idea = requireIdea(data, id);
    data.ideas = data.ideas.filter((candidate) => candidate.id !== id);
    if (data.focusId === id) {
      data.focusId = null;
    }
    await this.store.save(data);
    return idea;
  }
}

function requireIdea(data, id) {
  const idea = data.ideas.find((candidate) => candidate.id === id);
  if (!idea) {
    throw new Error("找不到這個想法。\n");
  }
  return idea;
}
