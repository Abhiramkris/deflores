const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const apiDir = path.join(root, "app", "api");
const tempDir = path.join(root, ".api_temp");
const outDir = path.join(root, "out");

try {
  if (fs.existsSync(apiDir)) {
    fs.renameSync(apiDir, tempDir);
  }

  execSync("npx next build", {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });

  if (fs.existsSync(outDir)) {
    execSync("zip -r -q ../out.zip .", { cwd: outDir, stdio: "inherit" });
    console.log("\x1b[32m%s\x1b[0m", "✓ Static export generated successfully in out/ and out.zip");
  }
} catch (err) {
  console.error("Export build failed:", err);
  process.exitCode = 1;
} finally {
  if (fs.existsSync(tempDir)) {
    fs.renameSync(tempDir, apiDir);
  }
}
