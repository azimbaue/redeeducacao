import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

const base = "http://127.0.0.1:3100";
const available = async () => {
  try { return (await fetch(base, { redirect: "manual", signal: AbortSignal.timeout(1500) })).ok; }
  catch { return false; }
};
if (await available()) throw new Error("A porta 3100 já está em uso.");
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "3100"], { stdio: "inherit" });
try {
  const end = Date.now() + 60000;
  while (!(await available())) {
    if (server.exitCode !== null || Date.now() >= end) throw new Error("O servidor de testes não iniciou. Execute npm run build antes do teste.");
    await wait(250);
  }
  const runner = spawn(process.execPath, ["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)], {
    stdio: "inherit",
  });
  const [code] = await once(runner,"exit");
  process.exitCode = typeof code === "number" ? code : 1;
} finally {
  if (server.exitCode === null) server.kill();
}
