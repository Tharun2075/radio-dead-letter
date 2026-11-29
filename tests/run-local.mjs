// run-local.mjs: `npm test`. Starts tests/serve.mjs on a free port, runs status.sh, guess tests and e2e
// against it, always stops the server, exits non-zero if any step failed.
import { spawn } from "node:child_process";
import { startServer } from "./serve.mjs";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { join } from "node:path";
import { existsSync, readdirSync } from "node:fs";

const root = fileURLToPath(new URL("..", import.meta.url));
const run = (cmd, args) => new Promise((res) => { const p = spawn(cmd, args, { cwd: root, stdio: "inherit" }); p.on("error", () => res(1)); p.on("close", (c) => res(c ?? 1)); });

// If Playwright's default headless browser is not installed, fall back to a Chromium already on disk (no download).
if (!process.env.CDP_URL && !process.env.CHROME_PATH) {
  try {
    const { chromium } = (await import("playwright")).default;
    try { await (await chromium.launch()).close(); }
    catch {
      // try browsers already cached on disk, newest first (headless shell, then full Chromium)
      const dir = join(homedir(), "Library/Caches/ms-playwright");
      const names = existsSync(dir) ? readdirSync(dir).filter((n) => /^chromium(_headless_shell)?-\d+$/.test(n)).sort((x, y) => Number(y.split("-")[1]) - Number(x.split("-")[1]) || y.length - x.length) : [];
      const rel = ["chrome-headless-shell-mac-arm64/chrome-headless-shell", "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"];
      let found = false;
      for (const n of names) for (const r of rel) {
        const exe = join(dir, n, r);
        if (found || !existsSync(exe)) continue;
        try { await (await chromium.launch({ executablePath: exe })).close(); process.env.CHROME_PATH = exe; found = true; console.log("using cached Chromium: " + exe); } catch { /* ignore */ }
      }
      if (!found) console.log("Chromium missing: run `npx playwright install chromium`");
    }
  } catch { /* ignore */ }
}
const s = await startServer(0);
const base = `http://127.0.0.1:${s.port}`;
console.log(`local server: ${base}`);
const steps = [["status", "bash", ["tests/status.sh", base]], ["guess", process.execPath, ["--test", "tests/guess.test.mjs"]], ["e2e", process.execPath, ["tests/e2e.mjs", base]]];
const results = [];
try { for (const [n, c, a] of steps) { console.log(`\n== ${n} ==`); results.push([n, await run(c, a)]); } }
finally { await s.close(); }
console.log("\n== summary ==");
for (const [n, c] of results) console.log(`${c === 0 ? "PASS" : "FAIL"} ${n}`);
process.exit(results.every(([, c]) => c === 0) && results.length === steps.length ? 0 : 1);
