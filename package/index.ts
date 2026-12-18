import { buildProject } from "../shared/buildProject/buildProject";

export async function build(inputPath: string, outPath: string, production: boolean): Promise<void> {
  const project = await Bun.file(inputPath).json();

  const output = await buildProject(project, production);

  await Bun.write(outPath, output);
}
