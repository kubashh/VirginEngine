# Making docs

Read this file before write any line of code!!!
This document is for Humans contributors and for AI documentation makers

## Basic knowledge

- read `/README.md` (in root directory)
- read `/.github/CHANGELOG.md` (might be usefull)
- documentation need inform about core API (`/core/`) where in `/shared/api.d.ts` are API headers
- AI Reference need handle core API and direct interaction with `.virginengine` file
- `.virginengine` file is just json but with specail functionality that editon and build know how to deal
- before pushing updated documentation format it with prettier with settings from `/package.json`
- `Prefab` is Node in files that can alive with `Node.create(files.Assets.Prefabs.MyPrefab)` where Prefab is NodeProps, such as every Node in Scenes

## Documentation files

- `/docs/docs.md` - Normal Docs (for Human and AI)
- `/docs/ai-reference.md`- AI Reference (for AI)

## `.virginengine` file

```json
{
  "files": {
    // Files are file system like where 'files' have own "type" (folder, scene, ...)
    "type": "folder",
    // Scenes folder is only place in files when you can make scenes and can't make folders.
    // Every scene is object with game objects in children array
    "Scenes": {
      "type": "folder",
      "MainScene": {
        "name": "MainScene",
        "type": "scene",
        "children": [
          {
            "type": "node",
            "name": "Parent",
            "active": true,
            "visible": true,
            "zIndex": 0,
            "transform": { "position": { "x": 0, "y": 0 }, "rotation": 0, "scale": { "x": 1, "y": 1 } },
            "script": "class ParentController {\n  start() {\n    for(let i = 0; i < 20; i++)\n      Node.create(file(`files.Prefabs.BoxPrefab`), this.node);\n  }\n}\n  ",
            "children": []
          },
          {
            "type": "node",
            "name": "AudioController",
            "active": true,
            "visible": true,
            "zIndex": 0,
            "transform": { "position": { "x": 0, "y": 0 }, "rotation": 0, "scale": { "x": 1, "y": 1 } },
            "audio": { "path": "files.Assets.Audio.InpactSound", "loop": false },
            "script": "class AudioController {\n  start() {\n    this.node.audio.play(0);\n  }\n}\n",
            "children": []
          }
        ]
      }
    },
    // assets is folder for assets. mostly andio and vides
    "Assets": {
      "type": "folder",
      "Images": {
        "type": "folder",
        "BoxImage": "base64 string ...", // here goes base64 src
        "Icons": { "type": "folder" }
      },
      "Audio": {
        "type": "folder"
      }
    },
    "Prefabs": {
      "type": "folder",
      "BoxPrefab": {
        "type": "node",
        "name": "BoxPrefab",
        "active": true,
        "visible": true,
        "zIndex": 0,
        "transform": { "position": { "x": 0, "y": 0 }, "rotation": 0, "scale": { "x": 20, "y": 20 } },
        "sprite": { "color": "", "path": "files.Assets.Images.BoxImage" },
        "script": "class BoxScript {\n  start() {\n    this.node.position = { x: random(-Camera.xOffset, Camera.xOffset), y: random(-Camera.yOffset, Camera.yOffset) };\n  }\n\n  update() {\n    const x = this.node.position.x - random(0, 2);\n    const y = this.node.position.y - random(0, 0.3);\n    this.node.position = { x: x < -Camera.xOffset ? Camera.xOffset : x, y: y < -Camera.yOffset ? Camera.yOffset : y };\n  }\n}\n",
        "children": []
      }
    }
  },
  // here is engine configuration
  "config": {
    "gameName": "HelloVirginEngine", // name of game
    "version": "1.0.0", // version, for now do nothing
    "author": "YourNick", // author of game
    "description": "Minimal native project", // game description
    "startingSceneName": "MainScene", // Scene loader on engine run
    "viewportSize": "1920x1080", // this looks screan aspect ratio and set word unit to value given. for targeting some resolution use this resolution as viewportSize (without px), it will also works in similar resolutions via auatomatic scaling. for desktop and mobile use `1920-2400x1080` or `1920-2520x1080`. important height cannot be range. shema: `WIDTHxHEIGHT` | `MIN_WIDTH-MAX_WIDTHxHEIGHT`
    "iconPath": "files.Assets.Images.Icons.MyIcon", // icon path for project
    "hydrateCanvasId": "", // if export should be js file with some external canvas id pass it here. in most cases live it empty (compiles to html)
    "devPerformanceInfo": false // this is development only flag that enables engine to print on screen ups, fps, objects, resources usage by parts (like Text render, Nodes update)
  },
  // this is engine metadata
  "metadata": {
    "modifiedDate": 1780000000000, // Date.now() in save
    "editorVersion": "0.27.0-dev.12" // editor version is for warns about different engine version that could break, but I recomend to use latest version, to get old version go to repo and in branch gh-pages in commits history are older builds
  }
}
```
