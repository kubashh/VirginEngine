<!-- before writing documentation see `/docs/README.md` to see real public API functions and classes methods -->

# VirginEngine Docs

For VirginEngine `0.27.0-dev.18`. See [AI project reference](ai-reference.md) for the importable project format.

## Quick start

1. Create a project or import a `.virginengine` project file.
2. Open a scene in the `Scenes` folder and add a node in the Hierarchy.
3. Select the node and add a Script component. Paste a named JavaScript class into it.
4. Test the project. Set `startingSceneName` to the scene you want to run first.
5. Export the game as HTML, or set `hydrateCanvasId` to export JavaScript for an existing canvas.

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

| Method           | When it runs                                                      |
| ---------------- | ----------------------------------------------------------------- |
| `start()`        | After scene nodes are created; also on the root of a cloned node. |
| `update()`       | During simulation updates, while the node is active.              |
| `render()`       | On animation frames, while the node is active and visible.        |
| `onActivate()`   | When `node.setActive(true)` is called.                            |
| `onDeactivate()` | When `node.setActive(false)` is called.                           |
| `onDestroy()`    | During node destruction, including scene teardown.                |

The simulation targets 60 updates per second at `timeScale = 1`. The render order is clear canvas, script rendering, sprites, then text. Keep game logic in `update()` and drawing in `render()`.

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

- `VirginEngine.updateDelta`: nominal simulation time step in seconds (`1 / 60` at normal speed), not measured frame time. This replaces `updateTime`.
- `VirginEngine.timeScale`: changes update frequency and sets `updateDelta` to `1 / (60 * timeScale)`. The default is `1`; `0` pauses updates and sets the delta to infinity. Delta-based movement is not necessarily sped up by changing this value because the update frequency and delta change inversely. Use finite, non-negative values.
- `VirginEngine.fullScreen`: whether the document currently has a fullscreen element.
- `VirginEngine.setFullScreen(true)` requests fullscreen; `false` exits fullscreen. Browser user-gesture and iframe permission requirements apply. The async wrapper does not await the underlying browser request, so check `fullScreen` or listen for `fullscreenchange` to confirm the result.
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

- `setActive(value)` sets `active` and invokes `onActivate()` or `onDeactivate()` on every call, even if the value has not changed. Direct assignment to `active` bypasses these hooks.
- `setVisible(value)` sets `visible` without invoking lifecycle hooks.
- These properties affect only the node itself, not its children. There is no inherited activation or visibility yet.
- In this version the editor stores `active` and `visible`, but the runtime constructor initializes both to `true` and does not apply the serialized values. Set them in `start()` when initial state matters. Clones also start with both flags true.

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
- `rotation` is stored in degrees and normalized to `[0, 360)`. It propagates to child rotations, but sprite rotation is not rendered yet.
- `scale` uses multipliers (`1` = original size). Assigning the entire vector updates immediate child scale fields and reloads the node's sprite. Changing one field directly does not trigger a reload.
- `getChildren()` returns immediate children, not all descendants.
- `clone()` returns the new node and calls its script's `start()`. The optional parent defaults to the original parent. Clones currently reuse the original name and can overwrite the parent's named child reference; retain the returned reference and avoid relying on name lookup for clones. Complex component/subtree cloning is not reliable yet.
- `destroy()` removes a node and its descendants and calls their `onDestroy()` hooks. Do not use the removed node afterwards. Destroying a clone may remove the shared named reference.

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
  img: HTMLImageElement;
  w: number;
  h: number;
  reload(): void;
  resize(): void;
  render(): void;
  getProps(): { path: string };
};
```

Choose an imported image in the Sprite component. `path` is resolved during the build. `reload()` refreshes the sprite's sizing and `resize()` recalculates its screen offset and size; neither loads a new asset from a changed path. The current sprite renderer subtracts the node position from the centered screen position, unlike Text which adds its position to the anchor. Rotation and non-uniform scaling are not fully supported. Sprites render in runtime node-list order.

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

Pass the playback position in seconds to `play()` (`0` starts from the beginning). Playback is queued until the first mouse-down event, due to browser autoplay restrictions. A queued playback is not canceled by `pause()`; avoid queuing audio for nodes that may be destroyed before the first click. There is no automatic scene audio cleanup, volume control or audio mixer API. Test imported audio in the target browsers.

### Experimental components

- Physics: `gravity: boolean`, `velocity: number`, `target: Vector2`, `addForce(force: Vector2): void`, `update(): void`. The current implementation interpolates toward a target; `velocity` is a scalar used for gravity, not a velocity vector. `addForce()` changes the target position. Physics updates automatically for active nodes.
- Collider: currently an empty placeholder; automatic collision detection is not implemented.
- Animation: `frames`, `currentFrame`, `render()`, `start()` and `stop()` exist, but the main render loop does not call Animation automatically and `stop()` is currently empty.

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

- `gameName`, `version`, `author`, `description`: project metadata.
- `startingSceneName`: exact name of the first scene.
- `hydrateCanvasId`: leave empty for a standalone HTML export. Otherwise the production export is JavaScript and expects an existing canvas with this ID. Editor Test always generates HTML.
- `devPerformanceInfo`: enables performance information in development/test builds only.

## Troubleshooting

- Script does not run: check that it starts with a named `class`, uses valid JavaScript and has a unique class name.
- Component is undefined: add the required component to that node in the Inspector.
- Nothing moves: check `active`, `timeScale`, keyboard focus and the current sprite coordinate convention.
- Object is not visible: check both `active` and `visible`.
- Scene fails to load: verify its exact name and that it is stored directly under `Scenes`.
- Audio does not play: pass `0` to `play()` and click inside the game.
- Imported project behaves differently: check the editor version before converting an older project.
