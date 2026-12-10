#!/usr/bin/env bun
import { build } from ".";

const [firstArg, inputPath, outPath] = process.argv.slice(2);
const procudtion: boolean = !process.argv.includes(`--dev`);

if (firstArg === `build`) {
  if (!inputPath) {
    printUsageExit(`pass input path to .virginengine file as argument`, 1);
  }
  if (!inputPath.endsWith(`.virginengine`)) {
    printUsageExit(`input path must end with .virginengine`, 1);
  }
  if (!outPath) {
    printUsageExit(`pass output path (.html) as another argument`, 1);
  }
  if (!outPath.endsWith(`.html`) && !outPath.endsWith(`.js`)) {
    printUsageExit(`output path must end with .html or .js`, 1);
  }

  await build(inputPath, outPath, procudtion);
} else if (firstArg === `dev`) {
  printUsageExit(`dev mode not implemented yet!'`, 1);
} else {
  printUsageExit(`bad command pased!`, 1);
}

function printUsageExit(msg: string, code: number): void {
  console.error(`error: ${msg}`);
  console.error(`usage:
  virginengine build <input_path> <output_path>
  bun x virginengine build input_path.virginengine output_path.html
  bun x virginengine build input_path.virginengine output_path.js`);
  process.exit(code);
}
