import { type TProject } from "./types";
import { emptyProject } from "./assets/assets";

export const keywords = [
  `type`,
  `transform`,
  `position`,
  `rotation`,
  `scale`,
  `active`,
  `visible`,
  `zIndex`,
  `rect`,
  `text`,
  `sprite`,
  `physics`,
  `audio`,
];

export const project: TProject = emptyProject();

export const files = project.files;
export const config = project.config;

export const editor = {
  selectedElement: {
    type: ``,
    value: ``,
  },
};
