#!/usr/bin/env node

import { run } from "../src/cli.js";

run(process.argv.slice(2)).catch((error) => {
  console.error(`\nIdea In Box 發生錯誤：${error.message}`);
  process.exitCode = 1;
});
