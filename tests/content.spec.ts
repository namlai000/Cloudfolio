import { test, expect } from "@playwright/test";
import { mkdtempSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

test("external build publishes only selected content and PDF", async () => {
  const dir = mkdtempSync(join(tmpdir(), "cloudfolio-"));
  const example = JSON.parse(readFileSync("profile.example.json", "utf8"));
  const file = join(dir, "profile.json");
  const out = join(dir, "site");
  writeFileSync(
    file,
    JSON.stringify({
      ...example,
      name: "Test <script> & Co",
      projects: example.projects.slice(0, 1),
      resume: "/resume.pdf",
    }),
  );
  writeFileSync(join(dir, "resume.pdf"), "%PDF-1.4");
  writeFileSync(join(dir, "notes.txt"), "unpublished");
  execFileSync("npm", ["run", "build:site", "--", "--outDir", out], {
    env: { ...process.env, CLOUDFOLIO_PROFILE: file },
    stdio: "pipe",
  });
  const html = readFileSync(join(out, "index.html"), "utf8");
  expect(html).toContain("Test &lt;script&gt; &amp; Co");
  expect(html).not.toContain(example.name);
  expect(readdirSync(out).sort()).toEqual([
    "assets",
    "index.html",
    "resume.pdf",
  ]);
});
