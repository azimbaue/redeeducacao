import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
export default defineConfig({
  testDir:"tests",
  use:{baseURL:"http://127.0.0.1:3100", launchOptions:existsSync(chrome) ? {executablePath:chrome} : {}},
  workers:1,
});
