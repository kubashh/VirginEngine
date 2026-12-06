<!-- before writing documentation see `/docs/README.md` to see real public API functions and classes methods -->

# VirginEngine Docs

Written for VirginEngine `0.27.1-dev.3` at [commit `68b229a`](https://github.com/kubashh/VirginEngine/commit/68b229a23214e6e4119a5b3323726aa3e6d787f2). See the [AI project reference](https://github.com/kubashh/VirginEngine/blob/main/docs/ai-reference.md) for the importable project format.

## Quick start

1. In the [VirginEngine editor](https://kubashh.github.io/VirginEngine/), create a project or choose **Add project from disk** to import a `.virginengine` file.
2. Open a scene in the `Scenes` folder and add a node in the Hierarchy.
3. Select the node and add a Script component. Paste a named JavaScript class into it.
4. In **Config**, set `startingSceneName` to the scene you want to run first. Click **Test** to play it.
5. Choose **File → SaveToFile** to download the editable project and **File → Build** to export the game.

For a visible first script, add **Text** to the same node (the Inspector adds Rect), then paste this class into Script. Test the scene and press the space bar to change the label.

```js
class SpaceCounter {
  start() {
    this.count = 0;
    this.node.text.value = "Press Space";
  }

  update() {
    if (Input.isKeyDown(" ")) this.node.text.value = String(++this.count);
  }
}
```

Keep a valid image and audio component reference in the project while experimenting. The current exporter emits malformed JavaScript for an empty image or audio table. The AI reference includes a complete example that satisfies this constraint.

Scenes must be stored directly in `Scenes` (no nested folders). Import audio using the editor.

## Scripts and game loop

Scripts are JavaScript classes, not TypeScript files. Use a unique class name and start the script with `class`. No imports or exports are needed. The engine creates an instance and assigns `this.node` before calling `start()`.

```js
class MoveRight {
  start() {
    this.speed = 120; // pixels per second
  }

  update() {
    // Sprites currently use inverted screen coordinates.
    this.node.position.x -= this.speed * VirginEngine.updateDelta;
  }
}
```

All lifecycle methods are optional and receive no arguments:

| Method           | When it runs                                                     |
| ---------------- | ---------------------------------------------------------------- |
| `start()`        | After scene nodes are created, and on the root of a cloned node. |
| `update()`       | During simulation updates, while the node is active.             |
| `render()`       | On animation frames, while the node is active and visible.       |
| `onActivate()`   | When `setActive(true)` changes an inactive node.                 |
| `onDeactivate()` | When `setActive(false)` changes an active node.                  |
| `onDestroy()`    | During node destruction, including scene teardown.               |

The simulation targets 60 updates per second at `timeScale = 1`. Due engine timers fire before physics and script updates. Physics runs before script updates in normal builds. When `devPerformanceInfo` is enabled, the development build runs script updates first. Each frame clears the canvas, then draws script rendering, sprites and text in separate passes. Keep game logic in `update()` and drawing in `render()`.

Use `onDestroy()` to remove browser event listeners, cancel timers and pause audio you own. These resources are not automatically cleaned up by the engine. Children are destroyed before their parent.

## Engine API

These names are available in game scripts. TypeScript signatures below describe the API; use JavaScript in the Script component.

```ts
type Vector2 = { x: number; y: number };

type VirginEngineAPI = {
  updateDelta: number;
  timeScale: number;
  readonly fullScreen: boolean;
  setFullScreen(show: boolean): Promise<void>;
  loadScene(name: string): Promise<void>;
  quit(): void;
};

type CameraAPI = {
  xOffset: number;
  yOffset: number;
};
```

- `VirginEngine.updateDelta` is the nominal simulation step in seconds (`1 / 60` at normal speed). Read it inside `update()`.
- `VirginEngine.timeScale`: changes update frequency and sets `updateDelta` to `1 / (60 * timeScale)`. The default is `1`; `0` pauses updates and sets the delta to infinity. Delta-based movement is not necessarily sped up by changing this value because the update frequency and delta change inversely. Use finite, non-negative values.
- `VirginEngine.fullScreen`: whether the document currently has a fullscreen element.
- `VirginEngine.setFullScreen(true)` requests fullscreen; `false` exits fullscreen. Browser user-gesture and iframe permission requirements apply. The method returns the browser promise. Await it from a user gesture and handle rejection.
- `VirginEngine.loadScene("MainScene")`: closes the current scene and loads another scene by its exact name. Old node references become invalid. Loading a scene resets the time scale to `1` and clears input state.
- `VirginEngine.quit()`: stops the engine and closes the current scene.
- `Camera.xOffset` and `Camera.yOffset`: half the canvas width and height in pixels; updated when the window resizes.

## Input and custom drawing

Use the static `Input` API from scripts. No Input component is needed.

```ts
class Input {
  static mousePosition: Vector2;
  static isKeyPressed(key: string): boolean;
  static isKeyDown(key: string): boolean;
  static isKeyUp(key: string): boolean;

  // Mouse button numbers: 0 = left, 1 = middle, 2 = right
  static isMousePressed(button: number): boolean;
  static isMouseDown(button: number): boolean;
  static isMouseUp(button: number): boolean;
}
```

`isKeyPressed()` and `isMousePressed()` check held state. The `Down` and `Up` methods check press and release edges since the last simulation update. Edges are cleared after each update. Keyboard repeat may generate repeated down edges. Use `KeyboardEvent.key` strings, such as `"ArrowRight"` or `" "` for the space bar. `isMousePressed()` replaces the old `isMouseClicked()` name; `mouseButtonsPressed` is an internal Set, not a function.

`Input.mousePosition` contains the last mouse position in viewport client pixels (`clientX`, `clientY`), initially `{ x: 0, y: 0 }`. For a canvas that is offset or CSS-scaled, convert to canvas coordinates:

```js
const canvas = Enbeded.ctx.canvas;
const rect = canvas.getBoundingClientRect();
const x = ((Input.mousePosition.x - rect.left) * canvas.width) / rect.width;
const y = ((Input.mousePosition.y - rect.top) * canvas.height) / rect.height;
```

Example: attach this script to a node with a Sprite component.

```js
class KeyboardMovement {
  update() {
    const p = this.node.position;
    const step = 180 * VirginEngine.updateDelta;

    if (Input.isKeyPressed("ArrowLeft")) p.x += step;
    if (Input.isKeyPressed("ArrowRight")) p.x -= step;
    if (Input.isKeyPressed("ArrowUp")) p.y += step;
    if (Input.isKeyPressed("ArrowDown")) p.y -= step;

    if (Input.isMouseDown(0)) {
      // Left mouse button was pressed since the last update.
    }
  }
}
```

### Low-level drawing

`Enbeded.ctx` (spelled `Enbeded`) is the engine's `CanvasRenderingContext2D`. It works in both standalone HTML and hydrated builds. Wrap changes to drawing state in `save()` and `restore()`.

```js
class DrawMarker {
  render() {
    const ctx = Enbeded.ctx;
    ctx.save();
    ctx.fillStyle = "red";
    ctx.fillRect(10, 10, 20, 20);
    ctx.restore();
  }
}
```

The engine clears the canvas before rendering and draws native sprites and text after scripts. The canvas is resized to the window dimensions; there is no fixed logical resolution or automatic letterboxing.

## Nodes and hierarchy

```ts
type Node = {
  readonly id: number;
  readonly name: string;
  active: boolean;
  visible: boolean;
  zIndex: number;
  parent: Node;
  position: Vector2;
  rotation: number;
  scale: Vector2;
  rect?: Vector2;
  text?: Text;
  sprite?: Sprite;
  physics?: Physics;
  animation?: Animation;
  audio?: AudioVE;
  collider?: Collider;
  setActive(active: boolean): void;
  setVisible(visible: boolean): void;
  getChildren(): Node[];
  clone(parent?: Node, name?: string): Node;
  destroy(): void;
};
```

Access children by their exact names, such as `this.node.Player`, or use `this.node.parent.Player` for a sibling. Hierarchy node names should start with an uppercase letter.

### Activation and visibility

| Behavior                | `active = false` | `visible = false` (active node) |
| ----------------------- | ---------------- | ------------------------------- |
| Script update           | No               | Yes                             |
| Physics update          | No               | Yes                             |
| Script/Sprite/Text draw | No               | No                              |
| Existing audio playback | Not stopped      | Not stopped                     |

- `setActive(value)` sets `active` and invokes `onActivate()` or `onDeactivate()` only when the value changes, before storing the new value. Direct assignment to `active` bypasses these hooks.
- `setVisible(value)` sets `visible` without invoking lifecycle hooks.
- These properties affect only the node itself, not its children. There is no inherited activation or visibility yet.
- In this release, nodes and clones start with `active` and `visible` set to `true` regardless of their saved values. Set the desired initial state in `start()`.

```js
class ToggleEnemy {
  start() {
    this.node.setVisible(false);
  }

  update() {
    if (Input.isKeyDown("e")) this.node.setVisible(!this.node.visible);
  }
}
```

### Transform and hierarchy operations

- `position` is in pixels. Assigning the whole vector moves immediate child positions too; changing individual `x` or `y` values does not propagate to children.
- `rotation` is stored in degrees and normalized to `[0, 360)`. It propagates to child rotations, and rotates Text around its anchor. Sprite currently applies an extra factor of π.
- `scale` uses multipliers (`1` = original size). Assigning the entire vector updates immediate child scale fields and reloads the node's sprite. Changing one field directly does not trigger a reload.
- `getChildren()` returns immediate children, not all descendants.
- `Node.create(props, name?)` creates a node from runtime properties. Supply its parent, a unique child name and a complete transform. For scripted nodes it creates the instance and assigns `this.node`. If you create a node after scene startup, call any initialization your script needs explicitly.
- `clone(parent?, name?)` returns the new node and calls `start()` on the clone's root script. The default parent and name come from the source node. Pass a unique name under the destination parent to preserve the original child reference. Complex subtrees and components are case-dependent, so test the template you clone.
- `destroy()` removes a node and its descendants, calls their `onDestroy()` hooks and removes the named entry from the parent. Use a unique sibling name for each clone so deleting it leaves the source entry intact.

```js
const label = this.node.ScoreLabel.clone(this.node, "BonusLabel");
label.text.value = "Bonus!";
```

### Draw order

`zIndex` is editable in the Inspector and available on runtime nodes. In this release, new nodes initialize it to `0` regardless of the saved value. Assigning `node.zIndex` stores a number, but the setter discards the sorted copy of the node list. The runtime keeps its existing node-list order in each render pass. For explicit layering, draw the relevant objects in one script's `render()` in the order you want them to appear.

## Components

Components are optional. Add them in the Inspector before accessing them in a script, or check for their presence.

### Rect

Controls the anchor for text rendering: `x` and `y` can be `-1`, `0` or `1` (left/top, center or right/bottom). The node's position offsets the anchor. Sprite rendering does not currently use Rect.

### Text

```ts
type TextProps = {
  value: string;
  color: string;
  fontSize: number;
  textAlign: "left" | "center" | "right";
  textBaseline: "top" | "middle" | "bottom";
};

type Text = TextProps & {
  render(): void;
  getProps(): TextProps;
};
```

Add Text (and Rect) to the node. `fontSize` is measured in pixels; node scale does not currently change it.

```js
class ScoreLabel {
  start() {
    this.score = 0;
    this.node.text.value = "Score: " + this.score;
  }
}
```

### Sprite

```ts
type Sprite = {
  path: string;
  reload(): void;
  resize(): void;
  render(): void;
  getProps(): { path: string };
};
```

Choose an imported image in the Sprite component. The build resolves `path` to an embedded asset. `reload()` refreshes sizing and `resize()` recalculates the screen offset and size using the current image. The sprite center is `(Camera.xOffset - position.x, Camera.yOffset - position.y)`. Sprite rotates about its center, but the angle is multiplied by π twice during degree conversion. A scale change on only one axis is ignored when the other axis is 1. Native size at scale `{ x: 1, y: 1 }` is the reliable baseline.

### Audio

```ts
type AudioVE = {
  play(currentTime: number): void;
  pause(): void;
  loop: boolean; // setter only
  readonly currentTime: number; // seconds
};
```

```js
class SoundPlayer {
  start() {
    this.node.audio.loop = true;
    this.node.audio.play(0);
  }

  onDeactivate() {
    this.node.audio.pause();
  }

  onDestroy() {
    this.node.audio.pause();
  }
}
```

Pass the playback position in seconds to `play()` (`0` starts from the beginning). Playback is queued until the first mouse-down event. `pause()` stops ongoing playback and leaves queued requests pending. Pause owned sounds during scene teardown, and test assets in your target browser. Firefox passes the stored data URL to the browser. The other runtime path wraps decoded bytes in a WAV header, assuming 32 kHz stereo 16-bit PCM, so regular compressed uploads can fail. The [AI project reference](https://github.com/kubashh/VirginEngine/blob/main/docs/ai-reference.md#embedded-resources) describes the asset format.

### Experimental components

- Physics: `gravity: boolean`, `velocity: number`, `target: Vector2`, `addForce(force: Vector2): void`, `update(): void`. The current implementation interpolates toward a target; `velocity` is a scalar used for gravity, not a velocity vector. `addForce()` changes the target position. Physics updates automatically for active nodes.
- Collider: currently an empty placeholder; automatic collision detection is not implemented.
- Animation: `frames`, `currentFrame`, `render()`, `start()` and `stop()` exist, but the main render loop does not call Animation automatically and `stop()` is currently empty.

## Prefabs

A prefab is a node saved under a project folder such as `Assets.Prefabs`. In a scene script, `file('files.Assets.Prefabs.Marker')` is replaced at build time with the prefab's properties. Use a simple asset node with a complete transform. Give each spawned node a unique uppercase-initial name and a parent so scene teardown can find it.

```js
class SpawnMarker {
  start() {
    const props = file(`files.Assets.Prefabs.Marker`);
    const marker = Node.create({ ...props, parent: this.node }, "Marker01");
    marker.position = { x: 40, y: 0 };
  }
}
```

Use a literal path with single quotes or backticks. The current double-quoted form generates invalid code. Prefab scripts and editor enum objects are serialized verbatim, so use scene nodes for scripted or enum-dependent templates. See the [AI reference](ai-reference.md#prefab-expansion) for the exact build rules.

## Timers and delays

`Timer.create(callback, seconds, repeating = false)` schedules a callback on a simulation update. Pass a finite positive duration. The handle's cancellation method is spelled `destory()` in this version. Save the handle on the owning script so it can cancel the timer when its node is destroyed.

```js
class Blink {
  start() {
    this.blink = Timer.create(() => this.node.setVisible(!this.node.visible), 0.5, true);
  }

  onDestroy() {
    this.blink.destory();
  }
}
```

Hidden nodes still update. Deactivating a node also leaves its timers running. A timer subtracts `VirginEngine.updateDelta` each update and fires at most once per update. Scene changes leave timers registered. For a real-time delay in milliseconds, use `await wait(500)`.

## Utility functions

```ts
function wait(ms: number): Promise<void>;
function random(max: number): number;
function random(min: number, max: number): number;
function randomInt(max: number): number;
function randomInt(min: number, max: number): number;
function lerp(a: Vector2, b: Vector2, t: number): Vector2;
```

- `wait(ms)` waits in real time, independent of engine time scale.
- `random(10)` returns a number from 0 (inclusive) to 10 (exclusive). `random(5, 10)` returns a number from 5 to 10 (exclusive). The two-argument implementation currently treats a zero upper bound as if it were omitted.
- `randomInt()` floors `random()`; for example, `randomInt(0, 20)` returns integers 0–19.
- `lerp(a, b, t)` returns a new interpolated vector. Use `t` between `0` and `1` to interpolate between the endpoints.

## Editor configuration

```ts
type Config = {
  gameName: string;
  version: string;
  author: string;
  description: string;
  startingSceneName: string;
  hydrateCanvasId: string;
  devPerformanceInfo: boolean;
};
```

- `gameName` names the project and exported file. `author` and `description` are included in standalone HTML metadata. `version` is the game's own version, separate from the editor version.
- `startingSceneName`: exact name of the first scene.
- `hydrateCanvasId`: leave empty for a standalone HTML export. Otherwise the production export is JavaScript and expects an existing canvas with this ID. Editor Test always generates HTML.
- `devPerformanceInfo`: enables performance information in development/test builds only.

## Export from the command line

With Bun and a matching published `virginengine` version, build a saved project outside the browser. From a checkout with dependencies installed and the core built, the equivalent entry point is `bun package/virginengine.ts build MyGame.virginengine MyGame.html`.

```sh
bun x virginengine@0.27.1-dev.3 build MyGame.virginengine MyGame.html
```

For a production build with `hydrateCanvasId` configured, use a `.js` output path. Include the matching `<canvas>` before loading the generated script. The engine sizes the canvas to the window. Add `--dev` for unminified HTML and development settings. The project configuration and build mode determine the output format.

## Troubleshooting

- Script does not run: check that it starts with a named `class`, uses valid JavaScript and has a unique class name.
- Component is undefined: add the required component to that node in the Inspector.
- Nothing moves: check `active`, `timeScale`, keyboard focus and the current sprite coordinate convention.
- Object is not visible: check both `active` and `visible`. For a Sprite, also check the image path and its screen coordinates.
- Scene fails to load: verify its exact name and that it is stored directly under `Scenes`.
- Audio does not play: pass `0` to `play()` and click inside the game.
- Imported project behaves differently: check the editor version before converting an older project.
