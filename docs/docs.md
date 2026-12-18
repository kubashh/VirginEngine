# VirginEngine — developer guide

Target version: **0.28.0**. Implementation baseline: [commit d6f694e](https://github.com/kubashh/VirginEngine/commit/d6f694ee44e2ec708befc36a75afffe0120a10ee), prepared from the final development snapshot with the maintainer-confirmed audio fix.

This guide covers the editor, runtime API, and production exporter. For the editable JSON format, exporter constraints and complete project example, see [AI reference](ai-reference.md).

## 1. Getting started

VirginEngine is a lightweight JavaScript engine for 2D browser games. Use the [web editor](https://kubashh.github.io/VirginEngine/) to create a project, add scenes and nodes, attach components and write scripts. Projects are saved as `.virginengine` JSON files; exported games are HTML or JavaScript.

1. Create a project and open its starting scene in **Scenes**.
2. Add a node named `Counter`, with Rect, Text and Script. Set Text to white, centered and middle-aligned.
3. Paste the following JavaScript class into Script, test the game, focus the preview and release Space.

```js
class SpaceCounter {
  start() {
    this.count = 0;
    this.node.text.value = "Release Space to count";
  }

  update() {
    if (Input.isKeyUp(" ")) {
      this.node.text.value = String(++this.count);
    }
  }
}
```

Use **File → SaveToFile** to download the editable project, **Add project from disk** to reopen it, and **File → Build** to export it. **File → Save** stores the project in browser IndexedDB. Image and audio folders may be empty in text-only games.

## 2. Scenes, nodes and scripts

Scenes are named entries in the Scenes folder. Each scene contains a hierarchy of nodes. Nodes may contain components, a script and child nodes. A script is a named JavaScript class, instantiated without arguments. The engine assigns `this.node` after the constructor, so do not access the owning node in the constructor or field initializers.

### Lifecycle

| Hook             | Runtime behavior                                                                                                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `start()`        | Once when a node first becomes active. Scene startup runs after the hierarchy exists and the scene is current; active runtime-created nodes start after their own children are created. |
| `update()`       | Once per simulation tick while active. Timers run before node updates; each node's script update precedes its physics update.                                                           |
| `render()`       | Each render frame while active and visible. A node's script is drawn before its Sprite and Text.                                                                                        |
| `onActivate()`   | Called during `setActive(true)` on an inactive node.                                                                                                                                    |
| `onDeactivate()` | Called once during each transition from active to inactive through `setActive(false)`.                                                                                                  |
| `onDestroy()`    | Called after the node is unregistered and its children are destroyed, before its audio is released.                                                                                     |

`start()` is guarded by an internal once-per-node flag. Initially inactive nodes start when first activated; later activations do not repeat startup. `onDeactivate()` executes once per active-to-inactive transition. Initial creation does not invoke `onActivate()` because the script is attached afterward. Do not invoke lifecycle hooks manually.

```js
class OptionalEnemy {
  start() {
    this.health = 100;
  }

  onActivate() {
    // Resume behavior when activated.
  }

  onDeactivate() {
    // Suspend behavior when deactivated.
  }
}
```

Scene startup can safely find pre-existing siblings. Runtime prefab creation starts descendants before their parents and before later siblings exist. Avoid sibling dependencies in a runtime child's `start()`; initialize cross-node relationships from the parent after construction. Do not change scenes or destroy a parent inside a child prefab's `start()`.

### Scene API

```js
await VirginEngine.loadScene("MainMenu");
VirginEngine.quit();
```

`loadScene(name)` checks the scene key, closes the old scene, creates the new hierarchy, sets it as current and runs startup. It resets `timeScale` to 1 **after** startup. Scene closure clears timers and input and destroys its nodes. Scene changes are immediate, not deferred to the end of the tick. Request transitions from controlled update/input handlers, not constructors, teardown or render hooks. `quit()` stops the engine and closes the current scene; it is not a pause function.

### Node API

| Member                          | Description                                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `name`, `id`                    | Name from properties and runtime-generated numeric ID. Do not use the ID as a persistent file identifier.          |
| `parent`, `children`            | Parent and ordered array of immediate children. Do not manually edit the hierarchy arrays.                         |
| `active`, `visible`             | Read-only properties; modify using `setActive()` and `setVisible()`.                                               |
| `destroyed`                     | Runtime destruction flag; treat as read-only even though the source exposes it as writable.                        |
| `position`, `scale`, `rotation` | Whole-vector position and scale assignment; rotation in degrees.                                                   |
| `zIndex`                        | Global rendering order, low values first.                                                                          |
| `clone(parent?)`                | Recreates the node's configuration and descendants, defaulting to its existing parent.                             |
| `destroy()`                     | Recursively removes the node, its descendants and their runtime registrations; repeated destruction returns early. |
| `script`, `scriptInstance`      | Class reference and constructed script instance.                                                                   |

Find a child by name or by its script class:

```js
const label = this.node.children.find((child) => child.name === "Label");
const controller = this.node.getChildByClass(HealthController);
const enemies = this.node.getChildrenByClass(EnemyController);
```

Class lookups search **direct** children and return script instances, not nodes. The singular method returns `null` if there is no match; the plural method returns an array. Old `node.Label` access is unsupported.

### Creating and cloning nodes

```js
const label = Node.create(
  {
    name: "ScoreLabel",
    active: true,
    visible: true,
    zIndex: 10,
    transform: { position: { x: 0, y: 0 }, rotation: 0, scale: { x: 1, y: 1 } },
    rect: { x: 0, y: 0 },
    text: {
      value: "Score: 0",
      color: "#ffffff",
      fontSize: 24,
      textAlign: "center",
      textBaseline: "middle",
    },
    children: [],
  },
  this.node,
);
```

`Node.create(props, parent?)` uses the current scene root by default; pass an explicit parent when convenient. Supply complete node properties, not a script instance. Runtime script properties contain class references rather than source strings. New active nodes normally start automatically; do not call their `start()` manually. Cloning copies component configuration, not arbitrary script state, timer state, playback position or current physics velocity. Animation cloning is incomplete.

Use `setVisible(false)` to hide a node while continuing its updates. Initial values of `active`, `visible` and `zIndex` are applied when creating nodes. `setActive(false)` removes the node from update and render lists. Neither operation automatically changes its children's active/visible flags; handle descendants explicitly when needed. Audio and timers are not automatically paused by deactivation.

## 3. Coordinates and transforms

Node positions use world-style coordinates: positive X points right, positive Y points up. The center of an unanchored Sprite or Text is the canvas center. `Camera.xOffset` and `Camera.yOffset` are half the canvas dimensions.

```js
const { x, y } = this.node.position;
this.node.position = { x: x + 10, y };
this.node.scale = { x: 2, y: 1 };
this.node.rotation = 90;
```

Position and scale getters return new readonly snapshots. `node.position.x += 10` does **not** move a node. Always assign the entire vector. Scale defaults to `{ x: 1, y: 1 }`; use finite positive values. Rotation normalizes to `[0, 360)`. Positive angles rotate child positions counterclockwise in world space, but the current Sprite/Text renderer passes positive angles to Canvas, so their orientations rotate clockwise on screen. This mismatch is a known bug.

Parent position changes translate descendants. Rotation changes rotate child positions around the parent and change their orientations. Scaling changes child offsets and scales recursively along world axes. The implementation uses stored world positions rather than local-to-world matrices; initial child transforms are taken as supplied, and arbitrary nonuniform scaling mixed with rotation is not a full affine transform system.

Text Rect anchors use `-1`, `0`, `1`: X is left, center, right; Y is top, middle, bottom. The position is added in X and subtracted in Y. For a top-left label inset by 16 pixels:

```js
this.node.rect = { x: -1, y: -1 };
this.node.position = { x: 16, y: -16 };
this.node.text.textAlign = "left";
this.node.text.textBaseline = "top";
```

Sprites are centered at the viewport center plus world X and minus world Y, independent of Rect. Canvas drawing and mouse coordinates use screen coordinates (top-left origin, Y down):

```js
const world = {
  x: Input.mousePosition.x - Camera.xOffset,
  y: Camera.yOffset - Input.mousePosition.y,
};
```

For an offset or CSS-scaled host canvas, first convert client coordinates using its bounding rectangle and the ratio of backing-store dimensions to CSS dimensions:

```js
const canvas = Enbeded.ctx.canvas;
const bounds = canvas.getBoundingClientRect();
const x = (Input.mousePosition.x - bounds.left) * (canvas.width / bounds.width);
const y = (Input.mousePosition.y - bounds.top) * (canvas.height / bounds.height);
const world = { x: x - Camera.xOffset, y: Camera.yOffset - y };
```

For example, attach the following script to a Sprite node to move it at 200 world units per simulated second using the arrow keys. Normalizing the direction keeps diagonal movement at the same speed.

```js
class PlayerMovement {
  update() {
    const dx = Number(Input.isKeyPressed("ArrowRight")) - Number(Input.isKeyPressed("ArrowLeft"));
    const dy = Number(Input.isKeyPressed("ArrowUp")) - Number(Input.isKeyPressed("ArrowDown"));
    const length = Math.hypot(dx, dy);

    if (length === 0) return;

    const { x, y } = this.node.position;
    const distance = 200 * VirginEngine.updateDelta;
    this.node.position = { x: x + (dx / length) * distance, y: y + (dy / length) * distance };
  }
}
```

## 4. Rendering and components

### Drawing order

Visible active nodes are sorted by ascending `zIndex` only when the order is dirty. For each node the engine calls script `render()`, Sprite and Text in that order. The canvas is cleared every frame; rendering continues when `timeScale` is zero. Use z-index to put HUD nodes above gameplay nodes. Avoid creating, destroying, activating or changing scenes from render callbacks because the render list is iterated live.

Custom drawing uses `Enbeded.ctx` (exact spelling). Keep gameplay logic in `update()` and preserve canvas state:

```js
class Crosshair {
  render() {
    const ctx = Enbeded.ctx;
    const { x, y } = Input.mousePosition;
    ctx.save();
    ctx.fillStyle = "#ffa500";
    ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.restore();
  }
}
```

### Sprite

Attach an image asset in the editor. Sprite uses a shared loaded source image, destination scaling, rotation around its center and off-screen culling. Runtime `sprite.path` is a compiled image ID, not the editor file path. Call `sprite.reload()` after changing that ID; scale assignment reloads automatically. Prefer preconfigured sprite prefabs instead of guessing compiled IDs.

### Text

`node.text` exposes `value`, `color`, `fontSize`, `textAlign` (`left`, `center`, `right`) and `textBaseline` (`bottom`, `middle`, `top`). The built-in font is serif. Text rotation uses the current Canvas angle convention noted above; node scale does not resize the font. Adjust `fontSize` directly for larger labels.

### Audio

Attach an audio asset through the editor. Audio is stored as a Base64 data URL containing the original encoded audio bytes, for example `data:audio/mpeg;base64,...` for MP3 or `data:audio/wav;base64,...` for WAV. Use the correct MIME type for the encoded file. The runtime passes the source to the browser's native audio playback.

The runtime exposes `play(currentTime)`, `pause()`, `currentTime` (seconds, getter) and a writable `loop` setter. `play(0)` starts at the beginning. Requests made before the first mouse press are queued, with at most one pending request per component. `pause()` cancels the queued request. Node destruction releases audio. Browser autoplay restrictions and codec support still apply.

```js
this.node.audio.loop = true;
this.node.audio.play(0);
// Later:
this.node.audio.pause();
```

Do not read `audio.loop` as a reliable getter in this revision. Use your own state if needed.

### Physics

Physics is a simple target-position interpolator, not a rigid-body simulation. Its target is initialized synchronously from node position. `gravity` is a boolean; `velocity` is a vertical value and `target` a world-space vector. `addForce({ x, y })` adds to the target, not to physical acceleration. Gravity decreases vertical velocity each tick; the update interpolates position toward the target by 0.5. If teleporting a physics node, synchronize the target as well.

```js
this.node.physics.addForce({ x: 30, y: 50 });
```

Collider is a stub. Animation currently stores `frames`, `fps` and `loop`, but is not automatically rendered by the engine, does not honor its FPS or loop settings, and has an empty `stop()` implementation. Implement collisions and animation in scripts until these components are complete.

## 5. Timing, timers and input

### Simulation timing

`VirginEngine.updateDelta` is a constant `1 / 60` seconds. `timeScale` changes the simulation update frequency rather than this delta: 0 pauses updates, 0.5 targets 30 updates per second, 1 targets 60 and 2 targets 120. Actual frequency depends on available CPU and the catch-up cap. Use finite nonnegative scales. Rendering remains independent.

```js
update() {
  const { x, y } = this.node.position;
  const distance = 180 * VirginEngine.updateDelta;
  this.node.position = { x: x + distance, y };
}
```

### Timer

The runtime signature is `Timer.create(callback, seconds, repeating?, owner?)`. The third argument defaults to `false`. Actual calls use positional arguments:

```js
class Spawner {
  start() {
    this.spawnTimer = Timer.create(() => this.spawn(), 0.5, true, this.node);
  }

  spawn() {
    Node.create(file("files.Prefabs.Token"), this.node);
  }

  onDestroy() {
    this.spawnTimer?.destroy();
  }
}
```

Provide a finite positive duration in seconds. Timers follow simulation time; scene close clears all timers. If supplied, an owner marked destroyed causes cancellation at the next timer update. **Inactive owners do not pause timers** in this revision. A timer can fire at most once per simulation tick. Call the handle's `destroy()` to cancel immediately. `wait(ms)` is an asynchronous browser delay in milliseconds, independent of timeScale and scene ownership; guard stale async continuations after scene changes.

### Input

| API                            | Description                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------- |
| `Input.isKeyPressed(key)`      | Held key.                                                                        |
| `Input.isKeyDown(key)`         | Key-down event since the last update; keyboard auto-repeat may trigger it again. |
| `Input.isKeyUp(key)`           | Key release since the last update.                                               |
| `Input.isMousePressed(button)` | Held mouse button.                                                               |
| `Input.isMouseDown(button)`    | Mouse press transition.                                                          |
| `Input.isMouseUp(button)`      | Mouse release transition.                                                        |
| `Input.mousePosition`          | Viewport client coordinates, Y down.                                             |

Use browser `event.key` values such as `"w"`, `"ArrowUp"` and `" "`. Mouse buttons are 0 left, 1 middle, 2 right. Transition sets clear after updates; all input sets clear on blur and scene close. Input transitions can accumulate while paused.

### Utilities and fullscreen

- `random(min, max)` returns a float; `randomInt(min, max)` floors it. Use increasing bounds; the upper endpoint is exclusive. A falsy `max` selects the single-bound branch, so avoid `random(-10, 0)` and use `-random(0, 10)` instead.
- `lerp(a, b, t)` returns a new interpolated 2D vector.
- `VirginEngine.fullScreen` reads browser fullscreen state. `VirginEngine.setFullScreen(show)` returns a promise; request fullscreen from a user gesture and handle errors.

```js
VirginEngine.setFullScreen(!VirginEngine.fullScreen).catch(console.warn);
```

## 6. Prefabs and assets

A prefab is an ordinary node file outside Scenes. Create `Token` inside a folder named `Prefabs`, then reference it using an exact literal compile-time call:

```js
const token = Node.create(file("files.Prefabs.Token"), this.node);
token.position = { x: 40, y: 20 };
```

The exporter recognizes exact calls such as `file("files.Prefabs.Token")`, including single quotes or backticks, but not variable paths or whitespace inside the call. `file()` is not a runtime filesystem API. Do not modify the prefab object itself; use a copy when overriding properties. Nested prefab scripts and audio are serialized through the same serializer as scenes. When changing a template instance’s Rect anchor, assign a new object (for example `token.rect = { x: -1, y: 0 }`) so the shared template is preserved. Keep scripts as named classes; identical class definitions may be deduplicated and conflicting class names fail the build.

## 7. Configuration and exporting

| Setting                                        | Meaning                                                                                      |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `gameName`, `version`, `author`, `description` | Project identity and metadata. Game version is separate from editor version.                 |
| `startingSceneName`                            | Exact key under `files.Scenes`.                                                              |
| `viewportSize`                                 | Editor preview size such as `1920x1080` or `1920-2400x1080`; not a fixed runtime resolution. |
| `iconPath`                                     | Image file path, or empty string.                                                            |
| `hydrateCanvasId`                              | Empty for standalone HTML; nonempty for production JS targeting an existing canvas.          |
| `devPerformanceInfo`                           | Development overlay with node counts, UPS and FPS.                                           |

The runtime resizes the canvas to the browser window. Responsive UI should use camera offsets, Rect anchors or canvas dimensions. For a host page, create the specified canvas before loading the generated module.

From a matching source checkout with Bun, dependencies and generated core in place:

```sh
bun package/virginengine.ts build MyGame.virginengine MyGame.html
bun package/virginengine.ts build MyGame.virginengine MyGame.html --dev
```

Use `.js` output and a configured `hydrateCanvasId` for a production hydrated build. The output mode is selected by config, not solely by the extension. After version 0.28.0 is published to npm, the corresponding pinned CLI command is `bun x virginengine@0.28.0 build MyGame.virginengine MyGame.html`. Use a matching release of the editor and CLI. Build only trusted project scripts: exported games execute their JavaScript directly.

## 8. Upgrading to 0.28.0

- Store children in arrays and look them up through `children` or the class lookup methods.
- Store Rect and Text alignment values directly as scalars.
- Move the node name into its properties and use `Node.create(props, parent?)`.
- Assign whole position and scale vectors. Update movement signs for world X right and Y up.
- Remove manual calls to startup after create/clone. Initially inactive nodes start on first activation.
- Use `setActive()`, `setVisible()`, and `timer.destroy()`. Timer durations use seconds; `wait()` uses milliseconds.
- `updateDelta` remains fixed when changing `timeScale`. A higher scale increases the number of simulation ticks.
- Correct legacy audio data URL prefixes such as `data:audio/audio/mpeg;base64,` to `data:audio/mpeg;base64,`. Preserve the original encoded file bytes.
- Set `metadata.editorVersion` to `"0.28.0"` when the project is compatible. The editor version prompt changes the metadata but does not migrate old hierarchy formats or scripts.

Projects generated for the final development snapshot of 0.28.0 can use the same schema with the stable editor version.

## 9. Current limitations and troubleshooting

- **Initialization:** Runtime prefab children start before later siblings exist. Avoid dependencies on later siblings and recursive lifecycle changes.
- **Destruction and rendering:** a throwing descendant teardown can interrupt sibling cleanup. Render callbacks must not mutate the live render list. Never create a node under a destroyed parent.
- **Assets and exporter:** failed image loads stop game startup. Use valid asset paths and data URLs. Keep names simple and scripts free of literal closing script tags when exporting HTML. A compile-time prefab call is exact string substitution, not parsing.
- **Declarations:** [core/api.d.ts](../core/api.d.ts) still has mismatches with runtime (including NodeProps audio and parent, missing component declarations and script types). Prefer the actual runtime implementation when they disagree.
- **Unfinished components:** Collider and Animation are not complete. The engine has no general rigid-body collision system, automatic animation player, or runtime asset loader.

If a game is blank, check the browser console, starting scene key, script class names and asset paths. Test both development and production, because production minification and development-only validation can behave differently.
