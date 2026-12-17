// npm install hook: prepare .env, then generate the Prisma client.
// On Windows a running `npm run dev` locks Prisma's engine file (EPERM);
// explain the fix instead of failing the whole install.
import { execSync } from "node:child_process";

execSync("node scripts/ensure-env.mjs", { stdio: "inherit" });
try {
  execSync("npx prisma generate", { stdio: "pipe" });
  console.log("✔ Prisma client generated");
} catch (e) {
  const out = `${e.stdout ?? ""}${e.stderr ?? ""}`;
  if (/EPERM|operation not permitted|EBUSY/i.test(out)) {
    console.warn(`
⚠  Prisma could not update its engine file because it is in use.
   A dev server (npm run dev) is probably still running in another terminal.
   1) Stop it (Ctrl + C in that terminal, or close VS Code terminals)
   2) Run:  npx prisma generate
   3) Run:  npm run dev

   Prisma engine file use में है — पहले चल रहा "npm run dev" बंद करें (Ctrl + C),
   फिर "npx prisma generate" और "npm run dev" चलाएँ।
`);
  } else {
    console.error(out);
    process.exit(1);
  }
}
