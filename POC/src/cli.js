import { confirm, input, select } from "@inquirer/prompts";
import { IdeaService } from "./service.js";
import { JsonIdeaStore } from "./store.js";

export async function run(args = []) {
  const service = new IdeaService(new JsonIdeaStore());
  if (args.length > 0) {
    await runDirectCommand(service, args);
    return;
  }

  printHeader();
  await mainLevel(service);
}

async function mainLevel(service) {
  while (true) {
    const action = await choose({
      message: "想做什麼？",
      choices: [
        { name: "Catch   抓住一個新想法", value: "catch" },
        { name: "List    列出並選擇想法", value: "list" },
        { name: "Post    展示目前 focus", value: "post" },
        { name: "Exit    離開", value: "exit" },
      ],
    });

    if (action === "catch") {
      await catchIdea(service);
    } else if (action === "list") {
      await listLevel(service);
    } else if (action === "post") {
      printIdea(await service.post(), "目前沒有 focus。先從 List 選一個，或 Catch 新想法。");
      await pause();
    } else {
      console.log("\n想法放好了。回到現在重要的事吧。\n");
      return;
    }
  }
}

async function listLevel(service) {
  while (true) {
    const ideas = await service.list();
    if (ideas.length === 0) {
      console.log("\nBox 還是空的。先 Catch 第一個想法吧。");
      await pause();
      return;
    }

    const focus = await service.post();
    const selectedId = await choose({
      message: "選擇一個想法",
      choices: [
        ...ideas.map((idea) => ({
          name: `${idea.title}${idea.id === focus?.id ? "  ← focus" : ""}`,
          value: idea.id,
        })),
        { name: "← Back", value: null },
      ],
      pageSize: 12,
    });

    if (selectedId === null) return;
    await ideaLevel(service, selectedId);
  }
}

async function ideaLevel(service, ideaId) {
  while (true) {
    const idea = await service.get(ideaId);
    if (!idea) return;
    const focus = await service.post();
    printIdea(idea);

    const action = await choose({
      message: "對這個想法做什麼？",
      choices: [
        {
          name: focus?.id === idea.id ? "Focus   ✓ 目前焦點" : "Focus   設為目前焦點",
          value: "focus",
          disabled: focus?.id === idea.id ? "已經是焦點" : false,
        },
        { name: "Add     補充資訊", value: "add" },
        { name: "Delete  刪除", value: "delete" },
        { name: "← Back", value: "back" },
      ],
    });

    if (action === "back") return;
    if (action === "focus") {
      await service.focus(ideaId);
      console.log(`\n✓「${idea.title}」現在是唯一焦點。`);
      await pause();
    } else if (action === "add") {
      const information = await ask({
        message: "補充資訊",
        validate: (value) => value.trim().length > 0 || "請輸入內容，或按 Ctrl+C 取消。",
      });
      await service.addNote(ideaId, information);
      console.log("\n✓ 已補充。 ");
    } else if (action === "delete") {
      const shouldDelete = await askConfirm({
        message: `確定永久刪除「${idea.title}」？`,
        default: false,
      });
      if (shouldDelete) {
        await service.delete(ideaId);
        console.log("\n✓ 已刪除。 ");
        return;
      }
    }
  }
}

async function catchIdea(service) {
  const title = await ask({
    message: "抓住什麼想法？",
    validate: (value) => value.trim().length > 0 || "想法不能是空白。",
  });
  const information = await ask({
    message: "補充一點脈絡（Enter 可略過）",
  });
  const idea = await service.catch(title, information);
  console.log(`\n✓ 已放進 Box：${idea.title}`);
  await pause();
}

async function pause() {
  await ask({ message: "按 Enter 繼續" });
}

async function choose(options) {
  console.log();
  return select(options);
}

async function ask(options) {
  console.log();
  return input(options);
}

async function askConfirm(options) {
  console.log();
  return confirm(options);
}

async function runDirectCommand(service, args) {
  const [command, ...rest] = args;
  if (command === "list") {
    const ideas = await service.list();
    const focus = await service.post();
    if (ideas.length === 0) console.log("Box 還是空的。");
    ideas.forEach((idea, index) => {
      console.log(`${index + 1}. ${idea.title}${idea.id === focus?.id ? " ← focus" : ""}`);
    });
  } else if (command === "catch") {
    const title = rest.join(" ");
    if (!title) throw new Error('請提供想法，例如：idea catch "做一個 CLI"');
    const idea = await service.catch(title);
    console.log(`已放進 Box：${idea.title}`);
  } else if (command === "post") {
    printIdea(await service.post(), "目前沒有 focus。");
  } else {
    console.log("用法：idea [list | catch \"想法\" | post]");
  }
}

function printHeader() {
  console.log("\nIdea In Box");
  console.log("Every idea deserves a place. Not every idea deserves today.\n");
  console.log("使用 ↑ ↓ 選擇，按 Enter 確認。\n");
}

function printIdea(idea, emptyMessage = "找不到想法。") {
  if (!idea) {
    console.log(`\n${emptyMessage}`);
    return;
  }
  console.log(`\n${idea.title}`);
  console.log("─".repeat(Math.max(4, idea.title.length)));
  if (idea.notes.length === 0) {
    console.log("還沒有補充資訊。");
  } else {
    idea.notes.forEach((note, index) => console.log(`${index + 1}. ${note.content}`));
  }
}
