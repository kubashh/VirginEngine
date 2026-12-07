# VirginEngine project reference for coding agents

Target: `0.28.0-dev.10`, revision `15d5a97`. Deliver editable projects as UTF-8 JSON with the extension `.virginengine`. Script fields contain JavaScript source strings. For editor actions, component properties and examples see [the developer guide](docs.md).

## Complete text-only project

Save the following JSON as `Counter.virginengine`. Import it, choose Test, focus the game and release Space. The centered label should change to 1, then 2. This example exercises scene selection, nested nodes, scalar alignment fields, input and Text with empty asset folders.

```json
{
  "files": {
    "type": "folder",
    "Scenes": {
      "type": "folder",
      "MainScene": {
        "type": "scene",
        "name": "MainScene",
        "children": [
          {
            "type": "node",
            "active": true,
            "visible": true,
            "zIndex": 0,
            "transform": {
              "position": {
                "x": 0,
                "y": 0
              },
              "rotation": 0,
              "scale": {
                "x": 1,
                "y": 1
              }
            },
            "script": "class CounterScript { start() { this.count = 0; this.label = this.node.children.find((child) => child.name === 'Label'); } update() { if (Input.isKeyUp(' ')) this.label.text.value = String(++this.count); } }",
            "name": "Counter",
            "children": [
              {
                "type": "node",
                "active": true,
                "visible": true,
                "zIndex": 0,
                "transform": {
                  "position": {
                    "x": 0,
                    "y": 0
                  },
                  "rotation": 0,
                  "scale": {
                    "x": 1,
                    "y": 1
                  }
                },
                "rect": {
                  "x": 0,
                  "y": 0
                },
                "text": {
                  "value": "Release Space to count",
                  "color": "#ffffff",
                  "fontSize": 24,
                  "textAlign": "center",
                  "textBaseline": "middle"
                },
                "name": "Label",
                "children": []
              }
            ]
          }
        ]
      }
    },
    "Assets": {
      "type": "folder",
      "Images": {
        "type": "folder"
      },
      "Audio": {
        "type": "folder"
      }
    },
    "Prefabs": {
      "type": "folder"
    }
  },
  "config": {
    "gameName": "Counter",
    "version": "1.0.0",
    "author": "",
    "description": "Keyboard counter",
    "startingSceneName": "MainScene",
    "viewportSize": "1920x1080",
    "iconPath": "",
    "hydrateCanvasId": "",
    "devPerformanceInfo": false
  },
  "metadata": {
    "editorVersion": "0.28.0-dev.10",
    "modifiedDate": 0
  }
}
```

Set `modifiedDate` to `Date.now()` when saving. Preserve the game's version separately from the editor version. Give independent projects unique game names because the editor uses them as storage keys. When migrating older JSON, convert named node properties to `children` arrays, move the old keys into each node’s `name`, flatten enum objects to their selected scalars, and update script child lookups and old `Node.create` calls. Add missing config fields such as `iconPath` and `viewportSize`. The editor’s version prompt updates the version label without migrating these structures.

## Tree and build rules

| Input                      | Export behavior                                                                                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `files.Scenes.MainScene`   | Each scene is a direct named entry under Scenes. Match its key to its name and use that key in scene loads.                                                                           |
| `children: NodeProps[]`    | Scenes and nodes store their direct descendants in an ordered array. Each node stores its own `name`. Access children through `node.children` or script-class lookups.                |
| Lowercase component key    | Recognized components are constructed by Node. Keep arbitrary game state on the script instance.                                                                                      |
| Alignment values           | Save scalar values. Rect uses numbers such as `0`; Text uses strings such as `"center"` and `"middle"`. The scene serializer accepts arrays under `children`.                         |
| `script`                   | Must begin at character zero with a named `class`. Use a unique class name across scene and prefab scripts. Class declarations are prepended to the generated module.                 |
| `files.Assets.Images.Name` | Store an image as an object with `type: "img"`, a valid data URL in `src` and numeric `quality`. Set quality to 1 to preserve transparency and source bytes.                          |
| `files.Assets.Audio.Name`  | Store an audio object with `type: "audio"` and a data URL in `src`. Prefer editor-imported audio. The non-Firefox playback path assumes 32 kHz stereo 16-bit PCM when building a WAV. |

A scene node's image component takes `{"sprite":{"path":"files.Assets.Images.Token"}}`. Its audio component takes `{"audio":{"path":"files.Assets.Audio.Pickup","loop":false}}`. The build resolves these paths to internal image IDs or audio source declarations. Use `node.audio.play(0)` after a mouse gesture. Put an optional favicon image path in `config.iconPath`. The standalone HTML builder reads it from the original project tree.

### Prefabs

A prefab is an ordinary node outside Scenes. Put the following entry in `files.Prefabs` alongside the folder's `type` property:

```json
{
  "Token": {
    "type": "node",
    "name": "Token",
    "children": [],
    "active": true,
    "visible": true,
    "zIndex": 0,
    "transform": { "position": { "x": 0, "y": 0 }, "rotation": 0, "scale": { "x": 1, "y": 1 } }
  }
}
```

Inside a scene script use `Node.create(file("files.Prefabs.Token"), this.node)`. The preprocessor matches exact literal calls with single quotes, double quotes or backticks. Dynamic paths and added whitespace bypass replacement. The parent is the optional second argument and the name comes from the prefab properties. Use an explicit parent inside scene startup. A root-only prefab script is supported. Prefabs use a separate serializer that replaces only the first script placeholder and skips scene audio conversion. Use plain scalar Text values and keep nested scripted hierarchies and audio on scene nodes when possible. The exporter can visit nested nodes more than once in both scenes and prefabs. A scripted child may fail with “Script must starts with 'class' key word!” after its first visit has already replaced the source with a class name. Put scripts on top-level scene nodes and let them control plain children when targeting this revision.

## Runtime contract

| API                                                                    | Semantics for generated scripts                                                                                                        |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `VirginEngine.loadScene(name)`, `quit()`                               | Scene change tears down the old root and clears input. Scene startup invokes `start()` on scripts.                                     |
| `VirginEngine.updateDelta`, `timeScale`                                | Update delta is in seconds. Scale defaults to 1, zero pauses simulation. Render runs separately.                                       |
| `VirginEngine.fullScreen`, `setFullScreen(show)`                       | Read fullscreen state or request a change from a user gesture. Setter returns a promise at runtime.                                    |
| `Node.create(props, parent?)`, `node.children`                         | Returns a new node. Class lookups on a parent return direct children's script instances. Use `node.destroy()` for teardown.            |
| `start`, `update`, `render`, `onActivate`, `onDeactivate`, `onDestroy` | Optional script methods. The engine sets `this.node` after construction. Direct runtime creation does not itself call start.           |
| `setActive(bool)`, `setVisible(bool)`                                  | Affect only the target node. Use the methods for list bookkeeping. Creation currently initializes both flags to true.                  |
| `Input.isKeyPressed/Down/Up`                                           | Actual method names are `isKeyPressed`, `isKeyDown`, `isKeyUp`. Use browser key strings. Transitions clear after each simulation tick. |
| `Input.isMousePressed/Down/Up`, `mousePosition`                        | Methods follow the same naming pattern. Use numeric browser button codes and viewport client coordinates.                              |
| `Timer.create(cb, seconds, repeating?)`, `wait(ms)`                    | Simulation timer vs. browser delay. Store timer handle and call `destory()` on teardown.                                               |
| `random`, `randomInt`, `lerp`                                          | Float range, floored range, and component-wise vector interpolation.                                                                   |
| `Enbeded.ctx`                                                          | Canvas 2D context. Save/restore state in render. Built-in sprites and text are drawn afterward.                                        |

Text positions add to Rect anchors. Sprite positions subtract from the canvas center. Separate draw passes and the ineffective z-index setter make a single custom render pass preferable when objects must interleave. Collider is a stub. Physics interpolates toward a target, and Animation has no automatic render pass.

## Validate a generated project

1. Parse JSON, resolve the starting scene and every media/prefab path, and check class names, node names, child arrays and node transforms. Use simple identifier keys for scene names because the exporter emits object keys unquoted. Use empty asset folders for games that draw only text or canvas primitives.
2. Build development HTML and production output. Empty `hydrateCanvasId` selects standalone HTML. A nonempty ID selects JavaScript in production and requires a host canvas with that exact ID. `viewportSize` controls editor preview choices. The runtime canvas follows window dimensions.
3. Exercise input, resize, spawn, destroy and scene changes in the browser. Confirm timers stop with their owners and audio starts after a mouse press. For hydrated games, also exercise the host page.
4. For exporter discrepancies inspect [preprocessing](../editor/build/preprocessing.ts), [scene serialization](../editor/build/jsCode.ts) and [HTML generation](../editor/build/buildProject.ts). For runtime discrepancies consult [Node](../core/components/Node.ts), [the engine loop](../core/classes/VirginEngine.ts) and [timers](../core/classes/Timer.ts). The [API declarations](../core/api.d.ts) contain older signatures.
