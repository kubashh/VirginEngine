import { version as virginEngineVersion } from "../../../package.json";
import audioIconSrc from "./AudioIcon.png";
import { boxSprite, happyBoxSprite, inpactSound } from "./rawSrc";
import { type TFileAudio, type TFileImg, type TFileNode, type TProject } from "../types";

export { audioIconSrc, virginEngineVersion };

export const defaultAssets = {
  boxImg: {
    type: `img`,
    src: boxSprite,
    quality: 1,
  } as TFileImg,
  happyBoxImg: {
    type: `img`,
    src: happyBoxSprite,
    quality: 1,
  } as TFileImg,
  audio: {
    type: `audio`,
    src: ``,
    quality: 1,
    loop: false,
  } as TFileAudio,
};

export function emptyProject(): TProject {
  return {
    files: {
      type: `folder`,
      Scenes: {
        type: `folder`,

        MenuScene: {
          type: `scene`,
          name: `MenuScene`,

          children: [],
        },

        MainScene: {
          name: `MainScene`,
          type: `scene`,

          children: [
            {
              type: `node`,
              name: `Parent`,
              active: true,
              visible: true,
              zIndex: 0,
              transform: {
                position: { x: 0, y: 0 },
                rotation: 0,
                scale: { x: 1, y: 1 },
              },
              script: `class ParentController {
  start() {
    for(let i = 0; i < 20; i++)
      Node.create(file(\`files.Prefabs.BoxPrefab\`), this.node);
  }
}
  `,
              children: [],
            },
            {
              type: `node`,
              name: `AudioController`,
              active: true,
              visible: true,
              zIndex: 0,
              transform: {
                position: { x: 0, y: 0 },
                rotation: 0,
                scale: { x: 1, y: 1 },
              },
              audio: { path: `files.Assets.Audio.InpactSound`, loop: false },
              script: `class AudioController {
  start() {
    this.node.audio.play(0);
  }
}
`,
              children: [],
            },
          ],
        },
      },

      Assets: {
        type: `folder`,
        Images: {
          type: `folder`,
          BoxImage: defaultAssets.boxImg,
          HappyBoxImage: defaultAssets.happyBoxImg,
          Icons: {
            type: `folder`,
          },
        },
        Audio: {
          type: `folder`,
          InpactSound: {
            type: `audio`,
            src: inpactSound,
            quality: 1,
          },
        },
      },
      Prefabs: {
        type: `folder`,
        BoxPrefab: {
          type: `node`,
          name: `BoxPrefab`,
          active: true,
          visible: true,
          zIndex: 0,
          transform: {
            position: { x: 0, y: 0 },
            rotation: 0,
            scale: { x: 20, y: 20 },
          },
          sprite: { color: ``, path: `files.Assets.Images.BoxImage` },
          script: `class BoxScript {
  start() {
    this.node.position = { x: random(-Camera.xOffset, Camera.xOffset), y: random(-Camera.yOffset, Camera.yOffset) };
  }

  update() {
    const x = this.node.position.x - random(0, 2);
    const y = this.node.position.y - random(0, 0.3);
    this.node.position = { x: x < -Camera.xOffset ? Camera.xOffset : x, y: y < -Camera.yOffset ? Camera.yOffset : y };
  }
}
`,
          children: [],
        } as TFileNode,
      },
    },
    config: {
      gameName: ``,
      version: `0.0.1`,
      author: ``,
      description: ``,
      startingSceneName: `MainScene`,
      viewportSize: `1920x1080`,
      iconPath: ``,
      hydrateCanvasId: ``,
      devPerformanceInfo: false,
    },
    metadata: {
      editorVersion: virginEngineVersion,
      modifiedDate: Date.now(),
    },
  };
}
