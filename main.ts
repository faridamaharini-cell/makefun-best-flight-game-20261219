// Aurora Courier entry point: copies game/ and screenshots/ into the output
// directory and writes dossier.json with the kit library, byte for byte.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTree(from: string, to: string): number {
  let files = 0;
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) files += copyTree(src, dst);
    else if (entry.isFile()) {
      cpSync(src, dst);
      files++;
    }
  }
  return files;
}

function assertSameSize(src: string, dst: string): void {
  const a = statSync(src).size;
  const b = statSync(dst).size;
  if (a !== b) throw new Error(`copy mismatch for ${src}: ${a} bytes in, ${b} bytes out`);
}

const gameSrc = join(repoDir, "game");
const shotsSrc = join(repoDir, "screenshots");
if (!existsSync(join(gameSrc, "index.html"))) throw new Error("game/index.html is missing");
if (!existsSync(shotsSrc)) throw new Error("screenshots/ is missing");

mkdirSync(outputDir, { recursive: true });
const gameFiles = copyTree(gameSrc, join(outputDir, "game"));
const shotFiles = copyTree(shotsSrc, join(outputDir, "screenshots"));
assertSameSize(join(gameSrc, "index.html"), join(outputDir, "game", "index.html"));
if (shotFiles < 3 || shotFiles > 4) throw new Error(`expected 3-4 screenshots, found ${shotFiles}`);

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`Aurora Courier handed in: ${gameFiles} game files, ${shotFiles} screenshots, dossier ${dossier.length} bytes`);
