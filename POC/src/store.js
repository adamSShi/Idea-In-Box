import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

export function defaultDataPath() {
  return process.env.IDEA_IN_BOX_DATA ?? join(homedir(), ".idea-in-box", "ideas.json");
}

export class JsonIdeaStore {
  constructor(path = defaultDataPath()) {
    this.path = path;
  }

  async load() {
    try {
      const content = await readFile(this.path, "utf8");
      const data = JSON.parse(content);
      return {
        version: 1,
        focusId: data.focusId ?? null,
        ideas: Array.isArray(data.ideas) ? data.ideas : [],
      };
    } catch (error) {
      if (error.code === "ENOENT") {
        return { version: 1, focusId: null, ideas: [] };
      }
      if (error instanceof SyntaxError) {
        throw new Error(`資料檔格式損壞：${this.path}`);
      }
      throw error;
    }
  }

  async save(data) {
    await mkdir(dirname(this.path), { recursive: true });
    const temporaryPath = `${this.path}.tmp`;
    await writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    await rename(temporaryPath, this.path);
  }
}
