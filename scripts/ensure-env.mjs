// Makes sure .env exists and contains the keys the app needs.
// - No .env           → created from .env.example with a random AUTH_SECRET
// - .env without keys → the missing keys are appended (existing values are kept)
// With --db it also creates the local SQLite database with demo data on first run.
// Plain Node: works on Windows, macOS and Linux.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { execSync, execFileSync } from "node:child_process";

const REQUIRED = {
  DATABASE_URL: '"file:./dev.db"',
  AUTH_SECRET: `"${randomBytes(32).toString("hex")}"`,
  NEXT_PUBLIC_SITE_URL: '"http://localhost:3000"',
};

if (!existsSync(".env")) {
  const base = existsSync(".env.example") ? readFileSync(".env.example", "utf8") : "";
  writeFileSync(".env", base.replace(/^AUTH_SECRET=.*$/m, `AUTH_SECRET=${REQUIRED.AUTH_SECRET}`));
  console.log("✔ Created .env from .env.example");
}

const hasValue = (txt, key) => {
  const m = txt.match(new RegExp(`^\\s*${key}\\s*=\\s*(.*)$`, "m"));
  return !!m && m[1].replace(/["'\s]/g, "") !== "";
};
let env = readFileSync(".env", "utf8");
const missing = Object.keys(REQUIRED).filter((k) => !hasValue(env, k));
if (missing.length) {
  // Drop empty lines for these keys, then append proper values.
  for (const k of missing) env = env.replace(new RegExp(`^\\s*${k}\\s*=.*\\r?\\n?`, "m"), "");
  const add = missing.map((k) => `${k}=${REQUIRED[k]}`).join("\n");
  writeFileSync(".env", `${env.replace(/\s*$/, "")}\n\n# Added automatically by scripts/ensure-env.mjs\n${add}\n`);
  console.log(`✔ Added to .env: ${missing.join(", ")}`);
}

if (process.argv.includes("--db")) {
  env = readFileSync(".env", "utf8");
  const m = env.match(/^\s*DATABASE_URL\s*=\s*["']?file:([^"'\r\n]+)/m);
  if (m) {
    const p = m[1].trim();
    // SQLite paths in DATABASE_URL are relative to the prisma/ folder.
    const dbFile = /^(\.{1,2}[\\/]|[^\\/:]+$)/.test(p) ? `prisma/${p.replace(/^\.[\\/]/, "")}` : p;
    if (!existsSync(dbFile)) {
      console.log("• First run: creating the local database with demo data…");
      execSync("npm run setup", { stdio: "inherit" });
    } else {
      // Apply any new migrations that came with `git pull`, then fill an empty catalogue with demo data.
      try {
        const out = execSync("npx prisma migrate deploy", { stdio: "pipe" }).toString();
        if (/Applying migration/.test(out)) console.log("✔ Database updated with the latest migrations");
      } catch (e) {
        console.warn("⚠ Could not apply migrations automatically. Run: npm run db:reset\n", String(e.stderr || e.message).slice(0, 400));
      }
      try {
        // execFileSync (no shell), so "$disconnect" is not expanded by sh/bash on macOS and Linux
        const code = "const {PrismaClient}=require('@prisma/client');const d=new PrismaClient();d.product.count().then(n=>{console.log(n);return d.$disconnect()}).catch(()=>console.log(-1))";
        const count = execFileSync(process.execPath, ["-e", code], { stdio: "pipe" }).toString().trim();
        if (count === "0") {
          console.log("• The catalogue is empty — adding demo products, customers and orders…");
          execSync("npm run db:seed", { stdio: "inherit" });
        }
      } catch {
        /* ignore — the app will still start */
      }
    }
  }
}
