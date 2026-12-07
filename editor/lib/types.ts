export type TObj<T> = Record<string, T>;

export type TProject = {
  files: TFileFolder;
  config: TConfig;
  metadata: {
    modifiedDate: number;
    editorVersion: string;
  };
};

export type TConfig = {
  gameName: string;
  version: string;
  author: string;
  description: string;
  startingSceneName: string;
  viewportSize: string;
  iconPath: string;
  hydrateCanvasId: string;
  devPerformanceInfo: boolean;
};

export type ProjectMetadata = {
  modifiedDate: number;
  editorVersion: string;
};

export type TFile = TFileNode | TFileScene | TFileImg | TFileAudio | TFileFolder;

export type TFileFolder = {
  // @ts-ignore
  type: `folder`;
  [key: string]: TFile | any;
};

export type TFileNode = {
  type: `node`;
  name: string;
  active: boolean;
  visible: boolean;
  zIndex: number;
  transform: {
    position: Vector2;
    rotation: number;
    scale: Vector2;
  };

  text?: {
    value: string;
    color: string;
    fontSize: number;
    textAlign: `left` | `center` | `right`;
    textBaseline: `bottom` | `middle` | `top`;
  };
  sprite?: { color: string; path: string };
  physics?: { gravity: boolean };
  audio?: { path: string; loop?: boolean };

  collider?: {};
  animation?: {
    position: Vector2;
    rotation: number;
    scale: Vector2;
  };

  script?: any; // ScriptInstance // before compilation it will be just text

  children?: TFileNode[];
};

export type TFileScene = {
  type: `scene`;
  name: string;
  children: TFileNode[];
};

export type TFileImg = {
  type: `img`;
  src: string;
  quality: number;
};

export type TFileAudio = {
  type: `audio`;
  src: string;
  quality: number;
};

export type TTransform = {
  position: Vector2;
  rotation: number;
  scale: Vector2;
};

export type Vector2 = {
  x: number;
  y: number;
};

export type VTypes = `boolean` | `number` | `string` | `array` | `object` | `function` | `enum` | `script`;
