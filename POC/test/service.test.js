import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { IdeaService } from "../src/service.js";
import { JsonIdeaStore } from "../src/store.js";

async function fixture() {
  const directory = await mkdtemp(join(tmpdir(), "idea-in-box-"));
  const path = join(directory, "ideas.json");
  return {
    path,
    service: new IdeaService(new JsonIdeaStore(path)),
    cleanup: () => rm(directory, { recursive: true, force: true }),
  };
}

test("catch stores a new idea", async (context) => {
  const { service, cleanup } = await fixture();
  context.after(cleanup);

  const caught = await service.catch("做一個 CLI");
  const ideas = await service.list();

  assert.equal(ideas.length, 1);
  assert.equal(ideas[0].id, caught.id);
});

test("catch can store initial information", async (context) => {
  const { service, cleanup } = await fixture();
  context.after(cleanup);

  const caught = await service.catch("做桌面提醒", "不要打斷目前焦點");

  assert.equal(caught.notes[0].content, "不要打斷目前焦點");
});

test("only the selected idea is the focus", async (context) => {
  const { service, cleanup } = await fixture();
  context.after(cleanup);
  const first = await service.catch("第一個");
  const second = await service.catch("第二個");

  await service.focus(first.id);
  await service.focus(second.id);

  assert.equal((await service.post()).id, second.id);
});

test("add appends information to the selected idea", async (context) => {
  const { service, cleanup } = await fixture();
  context.after(cleanup);
  const idea = await service.catch("值得補充的想法");

  await service.addNote(idea.id, "這是背景資訊");

  assert.equal((await service.get(idea.id)).notes[0].content, "這是背景資訊");
});

test("deleting the focus clears post", async (context) => {
  const { service, path, cleanup } = await fixture();
  context.after(cleanup);
  const idea = await service.catch("暫時的想法");
  await service.focus(idea.id);

  await service.delete(idea.id);

  assert.equal(await service.post(), null);
  assert.equal(JSON.parse(await readFile(path, "utf8")).focusId, null);
});
