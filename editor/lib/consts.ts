import { type TConfig, type TFileFolder, type TProject } from "./types";
import { emptyProject } from "./assets/assets";

export const project: TProject = emptyProject();

export const files: TFileFolder = project.files;
export const config: TConfig = project.config;
