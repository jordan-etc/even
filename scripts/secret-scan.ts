/** Lightweight scan of files Git would commit. Not a replacement for platform secret scanning. */
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { findSecrets } from "../lib/security/secrets";

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter((file) => file && file !== "package-lock.json");

const hits: string[] = [];
for (const file of files) {
  if (/(^|\/)\.env(\.(?!example$)[\w.]+)?$/.test(file)) hits.push(`${file}: environment file must not be committed`);
  let content: string;
  try {
    if (statSync(file).size > 1_000_000) continue;
    content = readFileSync(file, "utf8");
  } catch {
    continue; // Deleted but still indexed.
  }
  hits.push(...findSecrets(content).map((name) => `${file}: possible ${name}`));
}

if (hits.length > 0) {
  console.error(hits.join("\n"));
  process.exitCode = 1;
} else console.log(`Secret scan passed (${files.length} files).`);
