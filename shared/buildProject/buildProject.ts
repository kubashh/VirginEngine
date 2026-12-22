import { buildJs } from "./jsCode";
import {
  type TConfig,
  type TFileAudio,
  type TFileFolder,
  type TFileImg,
  type TFileScene,
  type TObj,
  type TProject,
} from "../../editor/lib/types";

// build project

export async function buildProject(project: TProject, production: boolean): Promise<string> {
  const object: BuildObject = {
    performanceInfo: !production && project.config.devPerformanceInfo,
    startingSceneName: project.config.startingSceneName,

    production,
    hydrate: production ? project.config.hydrateCanvasId : ``,

    files: JSON.parse(JSON.stringify(project.files)),
    scenes: {},
    images: new Map<string, TFileImg>(),
    audio: new Map<string, TFileAudio>(),
  };

  const jsCode = await buildJs(object);
  const output: string = object.hydrate ? jsCode : await buildHtml(project.config, project.files, jsCode);
  if (!output) throw new Error(`Build faild!`);

  const outputSize: number = new TextEncoder().encode(output).length;
  if (object.hydrate) {
    console.log(`JS size: ${fmtSize(outputSize)}`);
  } else {
    const jsSlice = output.slice(
      output.indexOf(`<script>`) + `<script>`.length,
      output.indexOf(`</script>`),
    );
    const jsSize: number = new TextEncoder().encode(jsSlice).length;
    const htmlSize: number = outputSize - jsSize;
    console.log(
      `index.html: ${fmtSize(outputSize)}\nHTML        ${fmtSize(htmlSize)}\nJS          ${fmtSize(jsSize)}`,
    );
  }

  return output;
}

function fmtSize(n: number): string {
  return `${(n / 1000).toFixed(3)} kB`.padStart(12, ` `);
}

async function buildHtml(config: TConfig, files: TFileFolder, jsCode: string): Promise<string> {
  const iconSrc = config.iconPath
    .split(`.`)
    .slice(1)
    .reduce((prev, key) => prev?.[key], files)?.src;

  return [
    `<!doctype html>`,
    `<html lang="en">`,
    `<head>`,
    `<meta charset="UTF-8">`,
    `<meta name="viewport"content="width=device-width,initial-scale=1.0">`,
    config.author ? `<meta name="author"content="${config.author}">` : ``,
    config.description ? `<meta name="description"content="${config.description}">` : ``,
    iconSrc ? `<link rel="icon"href="${iconSrc}"/>` : ``,

    `<title>${config.gameName}</title>`,
    `</head>`,

    `<body style="background-color:black;margin:0;overflow:hidden">`,
    `<canvas id="canvas"></canvas>`,
    `<script type="module">${jsCode}</script>`,
    `</body>`,
    `</html>`,
  ].join(``);
}

export type BuildObject = {
  performanceInfo: boolean;
  startingSceneName: string;

  production: boolean;
  hydrate: string;
  files: TObj<any>;
  scenes: TObj<TFileScene>;
  images: Map<string, TFileImg>;
  audio: Map<string, TFileAudio>;
};
