// Creates .env from .env.example (with a random AUTH_SECRET) if it doesn't exist,
// and — when run with --db — sets up the local database on first run.
// Plain Node, works on Windows, macOS and Linux.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { execSync } from "node:child_process";

if (!existsSync(".env")) {
  if (existsSync(".env.example")) {
    const secret = randomBytes(32).toString("hex");
    writeFileSync(".env", readFileSync(".env.example", "utf8").replace(/^AUTH_SECRET=.*$/m, `AUTH_SECRET="${secret}"`));
  } else {
    writeFileSync(".env", `DATABASE_URL="file:./dev.db"\nAUTH_SECRET="${randomBytes(32).toString("hex")}"\nNEXT_PUBLIC_SITE_URL="http://localhost:3000"\n`);
  }
  console.log("✔ Created .env (edit it to add Razorpay keys, site URL, etc.)");
}

if (process.argv.includes("--db")) {
  const env = readFileSync(".env", "utf8");
  const m = env.match(/^DATABASE_URL="?file:(.+?)"?\s*$/m);
  // SQLite paths are relative to the prisma/ folder.
  const dbFile = m ? (m[1].startsWith(".") ? `prisma/${m[1].replace(/^\.\//, "")}` : m[1]) : null;
  if (dbFile && !existsSync(dbFile)) {
    console.log("• First run: creating the local database with demo data…");
    execSync("npm run setup", { stdio: "inherit" });
  }
}

