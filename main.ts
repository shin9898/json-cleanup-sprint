// Entrypoint the make.fun grader runs (node /bot/main.ts on Node 22).
// The entry's judged text is the source of cleanup.js, the JSON cleanup
// program shipped beside this file; this script copies it, unchanged,
// to entry.txt in the output directory the grader hands over.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const solutionUrl = new URL('./cleanup.js', import.meta.url);
const solution = readFileSync(solutionUrl, 'utf8');

// The grader sets MAKEFUN_OUTPUT_DIR (/output); fall back to it when unset.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
writeFileSync(join(outputDir, 'entry.txt'), solution);
