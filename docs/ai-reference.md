# VirginEngine — AI project reference

Target **0.28.0**, implementation baseline [commit d6f694e](https://github.com/kubashh/VirginEngine/commit/d6f694ee44e2ec708befc36a75afffe0120a10ee) from the final development snapshot with the maintainer-confirmed audio fix. For coding agents that generate or modify importable projects. Runtime and exporter source take precedence over older declarations and documentation. See [developer guide](docs.md) for human-facing explanations.

## 1. Output contract

Deliver a UTF-8 JSON file named `*.virginengine`, not HTML renamed to that extension. Use a proper JSON encoder. No comments, trailing commas, functions outside script strings, `undefined`, NaN or Infinity. Store assets inside the project, with actual data URLs. Use meaningful node/file names and organize assets and prefabs into folders. Preserve the user's game version separately from `metadata.editorVersion`, which must be `0.28.0` for this target. Set `modifiedDate` to `Date.now()` when generating a real file.

Do not invent engine APIs or rely on Unity-style APIs. JavaScript scripts are embedded named classes, not TypeScript, modules, separate HTML or standalone files. Prefer Scene, Node, Sprite, Text, Audio and Timer features over recreating the entire engine in a custom canvas script. Custom canvas drawing is supported when necessary.

## 2. Complete minimal project

Save this valid JSON as `Counter.virginengine`. Import, test, focus the game and release Space. The label should count releases. This example intentionally uses empty media folders and nested scene nodes.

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
            "name": "Counter",
            "active": true,
            "visible": true,
            "zIndex": 0,
            "transform": { "position": { "x": 0, "y": 0 }, "rotation": 0, "scale": { "x": 1, "y": 1 } },
            "script": "class CounterScript { start() { this.count = 0; this.label = this.node.children.find(child => child.name === 'Label'); } update() { if (Input.isKeyUp(' ')) this.label.text.value = String(++this.count); } }",
            "children": [
              {
                "type": "node",
                "name": "Label",
                "active": true,
                "visible": true,
                "zIndex": 10,
                "transform": { "position": { "x": 0, "y": 0 }, "rotation": 0, "scale": { "x": 1, "y": 1 } },
                "rect": { "x": 0, "y": 0 },
                "text": {
                  "value": "Release Space to count",
                  "color": "#ffffff",
                  "fontSize": 24,
                  "textAlign": "center",
                  "textBaseline": "middle"
                },
                "children": []
              }
            ]
          }
        ]
      }
    },
    "Assets": {
      "type": "folder",
      "Images": { "type": "folder" },
      "Audio": { "type": "folder" }
    },
    "Prefabs": { "type": "folder" }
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
    "modifiedDate": 0,
    "editorVersion": "0.28.0"
  }
}
```

## 3. File tree schema

The top-level keys are `files`, `config`, `metadata`. A folder is an object containing `"type": "folder"` and named entries. `files.Scenes` is a special folder whose direct children are scenes; do not nest folders inside it. Scene objects contain `type: "scene"`, `name` and `children`. Match the scene key and name. Each node contains its own name and ordered `children` array. Use unique sibling names for predictable lookup; prefer simple safe keys without dots, quotes, backticks or reserved names such as `type`, `__proto__`, `constructor`.

The following TypeScript describes the editable JSON shape, not code to paste into a script:

```ts
type Vector2 = { x: number; y: number };
type Transform = { position: Vector2; rotation: number; scale: Vector2 };
type FileNode = {
  type: "node";
  name: string;
  active: boolean;
  visible: boolean;
  zIndex: number;
  transform: Transform;
  rect?: Vector2;
  text?: {
    value: string;
    color: string;
    fontSize: number;
    textAlign: "left" | "center" | "right";
    textBaseline: "bottom" | "middle" | "top";
  };
  sprite?: { path: string; color?: string };
  audio?: { path: string; loop?: boolean };
  physics?: { gravity: boolean };
  script?: string;
  children?: FileNode[];
};
type FileScene = { type: "scene"; name: string; children: FileNode[] };
type FileImage = { type: "img"; src: string; quality: number };
type FileAudio = { type: "audio"; src: string; quality: number };
```

Use all transform fields; default position is `{x:0,y:0}`, rotation 0, scale `{x:1,y:1}`. Keep `children: []` for leaves. Omit unused components entirely. Sprite color is an editor field, not implemented as a runtime drawing mode. Collider and Animation are intentionally omitted from the recommended file schema: Collider is empty, the Animation editor schema and runtime disagree, and the serializer rejects arrays other than `children`.

Enum values are scalars, not old `{type:"enum",selected:...}` objects. Rect values are numeric; Text alignment and baseline are strings; `fontSize` must be a number even if an editor input treats it as text.

## 4. Assets and prefab references

### Images

`files.Assets.Images.Token` must be an object with `type: "img"`, `src` as a valid complete image data URL and `quality` (0–1). Prefer PNG for pixel art and use quality 1 for original bytes; browser image optimization uses WebP at lower quality and keeps the original when smaller. Bun CLI builds bypass browser image optimization. Do not use external URLs or placeholder base64 text.

Reference images through the editable component:

```json
{ "sprite": { "path": "files.Assets.Images.Token" } }
```

The compiler converts this path to a numeric-string image ID. At runtime `sprite.path` is that ID, and `sprite.reload()` reloads the shared image. Do not hardcode numeric IDs in generated scripts. Use prefabs with preconfigured sprites, or copy a known runtime Sprite path from another node. The image must be referenced by an editable component to survive asset pruning. Runtime image loading happens before scene startup; any failed image rejects startup.

### Audio

`files.Assets.Audio.Pickup` must be an object with `type: "audio"`, `src` and numeric `quality`. Store the complete encoded audio file as a Base64 data URL using its actual MIME type. For MP3, use `data:audio/mpeg;base64,...`; for WAV, use `data:audio/wav;base64,...`. The browser's native audio element decodes the encoded payload.

Example audio file entry (replace the illustrative placeholder with actual Base64-encoded MP3 bytes):

```json
{ "type": "audio", "src": "data:audio/mpeg;base64,BASE64_ENCODED_MP3_BYTES", "quality": 1 }
```

Include the entire encoded file, including any format headers. Use a valid browser-supported codec and a matching MIME type. For older projects, correct duplicated MIME prefixes such as `data:audio/audio/mpeg;base64,` while preserving the original payload.

Editable component:

```json
{ "audio": { "path": "files.Assets.Audio.Pickup", "loop": false } }
```

Runtime audio props use `{ src, loop }` instead of `{ path, loop }`. Call `node.audio.play(0)` and `pause()`. `currentTime` is a getter in seconds; `loop` is a setter without a getter. Before the first mouse press the latest playback request per component is queued. Pause cancels queued playback; destroy releases resources. Autoplay may still be rejected. Do not rely on audio being paused when its node becomes inactive.

### Prefabs

A prefab is a normal `type: "node"` file outside `files.Scenes`, for example `files.Prefabs.Token`. It may contain nested scripted nodes, Sprite, Text, Audio and Physics. Create it from an exact compile-time literal:

```js
const token = Node.create(file("files.Prefabs.Token"), this.node);
```

The compiler recognizes exact single-quoted, double-quoted and backtick literal calls, with no extra whitespace. `file ("...")`, `file( "..." )`, variable paths, concatenations and template interpolation are not supported. `file()` is replaced with a generated variable; no runtime `files` tree is exposed. Only prefab nodes are supported by this replacement. Do not use it to read image/audio files directly.

To customize a prefab, shallow-copy the top-level object and any nested structures you modify. The compiler shares prefab properties across instances, and `rect` is assigned by reference at runtime; avoid mutating shared properties in place. Replace the whole Rect or copy it when overriding. Use explicit `parent` as second argument. `Node.create()` starts active runtime nodes automatically; never manually invoke `start()` again.

Example prefab entry, stored directly in `files.Prefabs` beside its `type: "folder"` marker:

```json
{
  "Token": {
    "type": "node",
    "name": "Token",
    "active": true,
    "visible": true,
    "zIndex": 1,
    "transform": { "position": { "x": 0, "y": 0 }, "rotation": 0, "scale": { "x": 1, "y": 1 } },
    "sprite": { "color": "", "path": "files.Assets.Images.Token" },
    "script": "class TokenScript { start() { this.life = Timer.create(() => this.node.destroy(), 2, false, this.node); } }",
    "children": []
  }
}
```

Supply a corresponding image asset at `files.Assets.Images.Token`. In a scene controller, use `Node.create(file("files.Prefabs.Token"), this.node)` to spawn a token that removes itself after two simulated seconds. Runtime-created active instances receive their own script object and startup hook automatically.

## 5. Scripts and exporter semantics

Each script source must begin at character zero with a named class (`class EnemyController { ... }`). Use simple valid JavaScript identifiers, globally unique class names for distinct definitions, and no imports/exports or TypeScript syntax. Identical classes with the same name are deduplicated; differing definitions with the same name are rejected. Avoid eager static initializers referencing engine, prefab or later class bindings, because declarations precede the core. Put runtime initialization inside hooks.

The build scans scene and prefab node trees, resolves sprite/audio paths, replaces literal prefab calls, moves scripts into class declarations and serializes scenes and used prefabs with `serializeNode()`. Generated declarations are ordered audio sources, classes, prefabs, core. Object keys are JSON-quoted by the serializer. Only `children` arrays are accepted by the serializer. Do not add arbitrary arrays to node properties; keep arrays and game data in scripts instead. A `script` field becomes a class reference, `audio.path` becomes a source reference and Sprite path becomes a string. Unused-prefab elimination is not fully transitive; do not assume unused scripts or their assets will be stripped.

The generated game is a JavaScript module, optionally minified with Terser. Do not rely on reflection over class names, source text or minified identifiers. Production removes console calls and debugging code. Avoid literal `</script>` sequences and unsafe names/metadata in standalone HTML, since the current HTML/template generation does not fully escape arbitrary inputs. Treat imported scripts as executable code and use trusted projects only.

## 6. Runtime contract

### Engine and utilities

```ts
VirginEngine.updateDelta; // readonly, 1 / 60 seconds
VirginEngine.timeScale; // finite nonnegative number, default 1
VirginEngine.loadScene(name: string): Promise<void>;
VirginEngine.quit(): void;
VirginEngine.fullScreen; // boolean getter
VirginEngine.setFullScreen(show: boolean): Promise<void>;
Timer.create(cb: () => void, seconds: number, repeating?: boolean, owner?: Node): TimerInstance;
// TimerInstance.destroy(): void
wait(ms: number): Promise<void>;
random(min: number, max: number): number;
randomInt(min: number, max: number): number;
lerp(a: Vector2, b: Vector2, t: number): Vector2;
Enbeded.ctx; // CanvasRenderingContext2D; exact spelling
Camera.xOffset; // half canvas width
Camera.yOffset; // half canvas height
```

These are signature illustrations, not a standalone TypeScript file. These APIs are available in the generated module's scope; do not import them in user scripts.

`timeScale` changes tick frequency, not fixed delta. Zero pauses update and timers but not render; at scale 2, target UPS is 120. Scene load resets timeScale to 1 after startup. Timers use seconds, update before nodes, are cleared on scene close and cancel on the next timer update after their owner is destroyed. Inactive owners continue running. Repeating timers fire at most once per tick. `wait()` uses browser milliseconds and is not scene-cancelled. Use owner timers for gameplay and cancel manually on teardown when immediate cancellation matters.

`random`/`randomInt` use an exclusive upper endpoint for increasing bounds; `max = 0` triggers the one-bound fallback. `lerp` creates a new vector. Fullscreen changes require a browser user gesture and may reject.

### Node and script APIs

| Member                                                                | Contract                                                                                                                            |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `Node.create(props, parent?)`                                         | Creates node, attaches components/script, recursively creates children and attempts startup. Defaults parent to current scene root. |
| `node.clone(parent?)`                                                 | Copies configuration and hierarchy, creates fresh scripts, not arbitrary runtime state.                                             |
| `node.destroy()`                                                      | Removes node from all runtime arrays and parent, destroys descendants, calls teardown and releases audio. Idempotent.               |
| `node.name`, `node.id`                                                | Name and numeric runtime identifier.                                                                                                |
| `node.parent`, `node.children`                                        | Parent and direct child array; don't edit directly.                                                                                 |
| `node.getChildByClass(Class)`                                         | First direct matching script instance or null.                                                                                      |
| `node.getChildrenByClass(Class)`                                      | Array of direct matching script instances.                                                                                          |
| `node.active`, `node.visible`                                         | Getter-only; use `setActive(bool)`, `setVisible(bool)`.                                                                             |
| `node.destroyed`                                                      | Destruction flag; treat as read-only.                                                                                               |
| `node.position`, `node.scale`                                         | New readonly snapshots; assign entire vectors.                                                                                      |
| `node.rotation`, `node.zIndex`                                        | Degrees and global render order.                                                                                                    |
| `node.rect`, `node.sprite`, `node.text`, `node.audio`, `node.physics` | Optional components. Guard accesses unless known present.                                                                           |
| `node.script`, `node.scriptInstance`                                  | Class reference and object instance.                                                                                                |

Runtime NodeProps omit the editor `type` marker; `script` is a class, `audio` uses `src`, and `sprite.path` is an already compiled image ID. Parent is a separate argument, not part of props. Always provide name, flags, zIndex and complete transform for manually created nodes.

### Lifecycle — implemented behavior, not intended behavior

- Scene construction suppresses startup via `creatingScene`. After construction the new scene is assigned to `Scene.current`, then active nodes start from a snapshot. The root is not in ordinary runtime lists. Startup stops if the current scene changes.
- Runtime node creation invokes `tryStart()` after creating its children. Each active child starts before its parent and before later siblings exist. Do not depend on later siblings from runtime child hooks. For cross-child setup, do it in the parent after construction.
- `tryStart()` marks a node started before calling its optional script hook and skips destroyed, inactive, already-started or scene-creation nodes. On first activation, the active flag is set before `tryStart()`, so initially inactive nodes initialize automatically. Do not manually call `start()`; subsequent activations do not repeat it.
- `setActive(false)` invokes `onDeactivate()` once per active-to-inactive transition. Avoid recursive lifecycle setter calls. Initial creation does not invoke `onActivate()`.
- Activation and visibility are per node, not inherited. A hidden active node updates, an inactive node is absent from both lists. Owned timers and audio are independent of activation. Never attach children to destroyed parents, even if a production check is absent.
- Update takes a snapshot of active nodes and checks scene identity and active/destroyed flags around script updates. Timers run first, then each script update and its Physics. Render iterates a live visible array. Avoid structural mutation or scene switching inside render callbacks. Queue such actions for a controlled update.
- Scene changes close the old scene immediately. Scene names and hydration IDs are interpolated into core string literals, so use simple identifiers. Node destruction unregisters before recursively destroying children; exceptions in descendant callbacks can still interrupt later cleanup. Do not throw from teardown hooks. Async work may outlive its node; check `destroyed` before accessing it.

A normal initialization pattern:

```js
class EnemyController {
  start() {
    this.hp = 100;
  }

  update() {
    const { x, y } = this.node.position;
    this.node.position = { x: x + 40 * VirginEngine.updateDelta, y };
  }
}
```

### Input and coordinates

`Input.isKeyPressed(key)`, `isKeyDown(key)`, `isKeyUp(key)` use browser `event.key`. Held keys are separate from down/up transitions, but auto-repeat can produce repeated down events. `Input.isMousePressed(button)`, `isMouseDown(button)`, `isMouseUp(button)` accept 0/1/2 for left/middle/right. Mouse position uses viewport client coordinates. Input transitions clear after simulation updates; blur and scene closure clear all sets.

World X right, world Y up. Positive rotation moves child positions counterclockwise, but Sprite/Text currently render positive rotation clockwise (Canvas convention). This mismatch is a known bug. Sprite draws at viewport center + world X, viewport center - world Y. Text draws at Rect anchor + X, anchor - Y. Rect anchors X/Y use -1/0/1 for left/center/right and top/middle/bottom. Sprite ignores Rect. Convert mouse to world for the standard full-window canvas:

```js
const mx = Input.mousePosition.x - Camera.xOffset;
const my = Camera.yOffset - Input.mousePosition.y;
```

Canvas uses X right/Y down, so custom draw calls need the inverse Y conversion and negative rotation radians to match mathematical world orientation, or positive radians to match the current built-in Sprite/Text orientation. Position and scale getters return fresh snapshots: never write `node.position.x` or `node.scale.y` directly. Assign full vectors. Parent changes propagate through descendants, with world-space positions and world-axis scale ratios, not a complete local/world affine transform model. Initial child transforms are supplied world values. Use positive finite scale and finite rotation/position.

### Rendering and components

The engine clears the canvas each frame and sorts active visible nodes by ascending `zIndex` when dirty. For each node: `scriptInstance.render()`, `sprite.render()`, `text.render()`. Draw HUD at higher z-index. Save/restore Canvas state in custom render. Use component-based rendering for sprites and text. Custom rendering should not drive game progression.

Text accepts `value`, `color`, numeric `fontSize`, `textAlign` and `textBaseline`, uses serif, supports rotation but does not scale font size with the node. Sprite uses shared images, destination scaling, center rotation and culling. Physics initializes target synchronously, updates gravity/vertical velocity and interpolates toward the target; `addForce` shifts target position, not physical acceleration. Collider is empty. Animation is incomplete (no engine render call, no working FPS/loop/stop behavior, shared frame Sprite objects on clone); implement game-specific animation/collision in scripts.

## 7. Export settings

Always supply the entire config object shown in the example. Set `startingSceneName` to an existing direct scene key. `viewportSize` controls editor preview, not exported runtime dimensions; accept `WIDTHxHEIGHT` or `MIN_WIDTH-MAX_WIDTHxHEIGHT`. `iconPath` is a full image path or `""`. `hydrateCanvasId: ""` exports standalone HTML; a nonempty ID exports JS only for production and needs a matching pre-existing canvas. Development builds are HTML. `devPerformanceInfo` displays node counts, FPS and UPS in development only. Canvas dimensions follow the browser window.

From the matching source checkout with Bun, dependencies and generated core:

```sh
bun package/virginengine.ts build Counter.virginengine Counter.html
bun package/virginengine.ts build Counter.virginengine Counter.html --dev
```

Use a `.js` path with hydration enabled for production. The CLI accepts extensions but does not infer output mode from them. Build both development and production and check the browser console. After publication, use the pinned CLI `bun x virginengine@0.28.0 build Counter.virginengine Counter.html`. Until then, the matching development checkout can be used to verify exports.

## 8. Migration checklist

When upgrading an older project:

- Convert named child objects to `children` arrays and put the former key into `name`. Replace `node.ChildName` with array/class lookup. Use `Node.create(props, parent?)` with `name` in props.
- Flatten legacy enum values to scalars. Add `zIndex`, `active`, `visible`, full transforms and missing config fields.
- Change `node.position.x += ...` and scale-field mutations to whole-vector assignment. Read getters as snapshots.
- Migrate to world X right/Y up for both Sprite and Text; review old movement, anchors and rotation signs. `zIndex` now orders all three render types together.
- Remove manually invoked `start()` after create/clone. Initially inactive nodes now start automatically on first activation. Use `timer.destroy()`, not `destory()`. Convert timing to constant delta and simulation seconds.
- Use `Input.isMousePressed()`, not `mouseButtonsPressed()`, and `setFullScreen(boolean)` with promise handling. Update editorVersion to `"0.28.0"` independently from the game version. The version prompt alone does not migrate the project. The final development snapshot uses the same schema as this release.

## 9. Validation before delivery

1. Parse JSON, ensure all folder/node tags and required properties are valid, verify scene names and complete transforms. Use finite values, numeric zIndex/fontSize, positive scale and scalar alignment.
2. Resolve every asset path to the correct file type, every literal prefab path to a node outside Scenes, and optional icon path to an image. Verify real media data and audio encoding. Validate script syntax and class conflicts; check every class lookup references an emitted class.
3. Check startup dependencies for complete scene trees versus runtime prefab trees, safe inactive activation, owner timers, and scene transitions. Avoid calling hooks manually, mutating child arrays or using nonexistent engine APIs.
4. Export both development and production; open the game in a browser and exercise menu, scene switching, spawn/clone/destroy, input, resize, audio, pause, timers, render ordering and fullscreen. Test audio playback and codec compatibility in the target browsers. A valid JSON file alone does not guarantee a playable build.
5. Report any untested or incomplete features honestly. For a project file, include the actual `.virginengine` artifact, not only code or a screenshot.

## 10. Authoritative source map

- [Project format and types](../editor/lib/types.ts), [documentation instructions](README.md), [changelog](../.github/CHANGELOG.md)
- [Node lifecycle and transforms](../core/components/Node.ts), [Scene](../core/classes/Scene.ts), [engine loop](../core/classes/VirginEngine.ts)
- [Timer](../core/classes/Timer.ts), [Input](../core/classes/Input.ts), [utilities](../core/util/api.ts), [runtime values](../core/values/consts.ts)
- [Sprite](../core/components/Sprite.ts), [Text](../core/components/Text.ts), [AudioVE](../core/components/AudioVE.ts), [Physics](../core/components/Physics.ts), [Animation](../core/components/Animation.ts)
- [Preprocessing](../editor/build/preprocessing.ts), [serializer](../editor/build/serialize.ts), [JS build](../editor/build/jsCode.ts), [HTML build](../editor/build/buildProject.ts), [CLI](../package/virginengine.ts)
- [API declarations](../core/api.d.ts): useful but incomplete; runtime has priority, especially for `NodeProps`, script types, owner timers and components.
