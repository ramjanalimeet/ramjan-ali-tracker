// Recompresses the built-in blog artwork in public/assets/blog and adds a 384px
// thumbnail next to every 640px one, so article cards load a smaller file on
// desktop. Dashboard covers in public/assets/blog/queue are drawn by
// scripts/blog-covers.mjs with the same settings and are skipped here.
//
//   node scripts/optimize-blog-images.mjs
import { readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sharp = createRequire(join(root, "package.json"))("sharp");
const dir = join(root, "public/assets/blog");
const WEBP = { quality: 78, effort: 6, smartSubsample: true };

let before = 0;
let after = 0;
for (const name of readdirSync(dir).filter((n) => n.endsWith(".webp") && !n.endsWith("-384.webp"))) {
  const file = join(dir, name);
  const size = statSync(file).size;
  before += size;
  const buffer = await sharp(file).webp(WEBP).toBuffer();
  // Keep the original unless recompressing saves at least 10%.
  if (buffer.length < size * 0.9) writeFileSync(file, buffer);
  after += Math.min(size, buffer.length < size * 0.9 ? buffer.length : size);

  if (name.endsWith("-640.webp")) {
    const full = join(dir, name.replace("-640.webp", ".webp"));
    const source = existsSync(full) ? full : file;
    await sharp(source).resize(384, 216).webp(WEBP).toFile(join(dir, name.replace("-640.webp", "-384.webp")));
  }
}
console.log(`Blog artwork: ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`);
