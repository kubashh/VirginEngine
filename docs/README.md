# Making docs

Read this file before write any line of code!!!
This document is for Humans contributors and for AI documentation makers

## Basic knowledge

- read `/README.md` (in root directory)
- read `/.github/CHANGELOG.md` (might be usefull)
- documentation need inform about core API (`/core/`) where in `/core/api.d.ts` are API headers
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
    // Every scene is object with game object assigned with their names
    "Scenes": {
      "type": "folder",
      "MainScene": {
        "type": "scene",
        "name": "MainScene",
        "Controller": {
          "type": "node",
          "transform": {
            "position": { "x": 0, "y": 0 },
            "rotation": 0,
            "scale": { "x": 1, "y": 1 }
          },
          "Label": {
            "type": "node",
            "transform": {
              "position": { "x": 0, "y": 0 },
              "rotation": 0,
              "scale": { "x": 1, "y": 1 }
            },
            "rect": {
              "x": { "type": "enum", "options": [-1, 0, 1], "selected": 0 },
              "y": { "type": "enum", "options": [-1, 0, 1], "selected": 0 }
            },
            "text": {
              "value": "Hello VirginEngine",
              "color": "#ffffff",
              "fontSize": 24,
              "textAlign": { "type": "enum", "options": ["left", "center", "right"], "selected": "center" },
              "textBaseline": {
                "type": "enum",
                "options": ["bottom", "middle", "top"],
                "selected": "middle"
              }
            }
          },
          "script": "class HelloController {\n  start() { this.elapsed = 0; }\n  update() { this.elapsed += VirginEngine.updateDelta; this.node.Label.text.value = 'Time: ' + Math.floor(this.elapsed); }\n}"
        }
      }
    },
    // assets is folder for assets. mostly andio and vides
    "Assets": {
      "type": "folder",
      "Images": {
        "type": "folder",
        "ExampleImage": {
          "type": "img",
          "src": "base64 string ..." // here goes base64 src
        }
      },
      "Audio": {
        "type": "folder"
      }
    },
    "Prefabs": {
      "type": "folder"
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
