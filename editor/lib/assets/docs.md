<!-- before writing documentation see `/core/api.d.ts` to see real public API functions and classes methods -->

# VirginEngine Docs

## Quick start

1. Create a project or import a `.virginengine` project file.
2. Open a scene in the `Scenes` folder and add a node in the Hierarchy.
3. Select the node and add a Script component. Paste a named JavaScript class into it.
4. Test the project. Set `startingSceneName` to the scene you want to run first.
5. Export the game as HTML, or set `hydrateCanvasId` to export JavaScript for an existing canvas.

Scenes must be stored directly in `Scenes` (no nested folders). Import audio as `.mp3`.

## Scripts and game loop

Scripts are JavaScript classes, not TypeScript files. Use a unique class name and start the script with `class`. No imports or exports are needed. The engine creates an instance and assigns `this.node` before calling `start()`.

```js
class MoveRight {
  start() {
    this.speed = 120; // pixels per second
  }

  update(deltaTime) {
    // Sprites currently use inverted screen coordinates.
    this.node.position.x -= this.speed * deltaTime;
  }
}
```

- `start()` runs after scene nodes have been created, and when a scripted node is cloned.Replace the `update()` bullet under **Scripts and game loop** with:
- `update(deltaTime)` runs on a fixed-step loop targeting 60 updates per second at `timeScale = 1`. The engine passes `deltaTime` to every script’s `update()` method; scripts may use it or ignore it. Physics updates run before script updates.
  The existing examples can stay unchanged: an `update()` method with no parameter still works. The `deltaTime` unit isn’t specified in the information provided, so I haven’t documented one.
- `render()` runs on animation frames, after the engine draws sprites and text. It receives no rendering context argument.
- All three methods are optional. Keep drawing in `render()` and game logic in `update()`.
- There is no script cleanup hook yet. Remove any browser listeners, intervals or timers you create before destroying their owner or switching scenes.

## Engine API

These names are available in game scripts. TypeScript signatures below describe the API; use JavaScript in the Script component.

```ts
type Vector2 = { x: number; y: number };

type VirginEngineAPI = {
  timeScale: number;
  loadScene(name: string): Promise<void>;
  quit(): void;
};

type CameraAPI = {
  xOffset: number;
  yOffset: number;
};
```

- `VirginEngine.timeScale`: scales the update rate. Use `0` to pause updates and `1` for normal speed. Rendering and browser events continue while paused. Use a finite, non-negative value.
- `VirginEngine.loadScene("MainScene")`: closes the current scene and loads another scene by its exact name. Old node references become invalid.
- `VirginEngine.quit()`: stops the engine and closes the current scene.
- `Camera.xOffset` and `Camera.yOffset`: half the canvas width and height in pixels; updated when the window resizes.

## Input and custom drawing

Use the `Input` class to check keyboard and mouse state from scripts. It provides static methods; no `Input` component is needed.

```ts
class Input {
  static isKeyPressed(key: string): boolean;
  static isKeyDown(key: string): boolean;
  static isKeyUp(key: string): boolean;

  // Mouse button numbers: 0 = left, 1 = middle, 2 = right
  static isMouseClicked(button: number): boolean;
  static isMouseDown(button: number): boolean;
  static isMouseUp(button: number): boolean;
}
```

`isKeyPressed()` checks whether a key is currently held. `isKeyDown()` and `isKeyUp()` check whether it was pressed or released during the current frame. The mouse methods provide the corresponding clicked, pressed, and released checks. Pass keyboard keys as strings, such as `"ArrowRight"` or `" "` for the space bar.

Example: attach this script to a node with a Sprite component.

```js
class KeyboardMovement {
  update() {
    const p = this.node.position;

    if (Input.isKeyPressed("ArrowLeft")) p.x += 3;
    if (Input.isKeyPressed("ArrowRight")) p.x -= 3;
    if (Input.isKeyPressed("ArrowUp")) p.y += 3;
    if (Input.isKeyPressed("ArrowDown")) p.y -= 3;

    if (Input.isKeyDown(" ")) {
      // Space was pressed this frame.
    }

    if (Input.isMouseClicked(0)) {
      // The left mouse button was clicked.
    }
  }
}
```

For custom drawing in a normal HTML build, obtain the context with `document.getElementById("canvas").getContext("2d")` in `render()`. For a hydrated build, use your configured canvas ID. Use `ctx.save()` and `ctx.restore()` around drawing to avoid changing other rendering state. The engine clears the canvas before each frame.

## Nodes and hierarchy

```ts
type Node = {
  readonly id: number;
  readonly name: string;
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
  getChilds(): Node[];
  clone(parent?: Node): Node;
  destroy(): void;
};
```

Access children by their exact names, such as `this.node.Player`, or use `this.node.parent.Player` for a sibling. Hierarchy node names should start with an uppercase letter.

- `position` is in pixels. Assigning the whole vector moves child positions too; changing individual `x` or `y` values does not propagate to children.
- `rotation` is stored in degrees and normalized to 0–359 (fractional values are also possible). It propagates to child rotations, but sprite rotation is not rendered yet.
- `scale` uses multipliers (`1` = original size). Assigning the entire vector updates child scales and reloads the sprite. Changing one field directly does not trigger a reload.
- `getChilds()` returns the immediate children, not all descendants.
- `clone()` returns the new node and calls its script's `start()`. The optional parent defaults to the original parent. Clones currently reuse the original name and can overwrite the parent's named child reference; retain the returned reference and avoid relying on name lookup for clones.
- `destroy()` removes a node and its descendants. Do not use the removed node afterwards.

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

Choose an imported image in the Sprite component. `path` is resolved during the build. `reload()` refreshes the sprite's sizing and `resize()` recalculates its screen offset and size; neither loads a new asset from a changed path. The current sprite renderer subtracts the node position from the centered screen position, unlike Text which adds its position to the anchor. Rotation and non-uniform scaling are not fully supported.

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
}
```

Pass the playback position in seconds to `play()` (`0` starts from the beginning). Playback is queued until the first mouse-down event, due to browser autoplay restrictions.

### Experimental components

- Physics: `gravity: boolean`, `velocity: number`, `target: Vector2`, `addForce(force: Vector2): void`, `update(): void`. The current implementation interpolates toward a target; `velocity` is a scalar used for gravity, not a velocity vector. `addForce()` changes the target position. Physics is updated automatically.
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
  fullScreen: boolean;
  startingSceneName: string;
  hydrateCanvasId: string;
  devPerformanceInfo: boolean;
};
```

- `gameName`, `version`, `author`, `description`: project metadata.
- `fullScreen`: fullscreen-related build option. The current runtime toggles fullscreen on right-click rather than automatically entering fullscreen.
- `startingSceneName`: exact name of the first scene.
- `hydrateCanvasId`: leave empty for a standalone HTML export. Otherwise the export is JavaScript and expects an existing canvas with this ID.
- `devPerformanceInfo`: enables performance information in development/test builds only.

## Troubleshooting

- Script does not run: check that it starts with a named `class`, uses valid JavaScript and has a unique class name.
- Component is undefined: add the required component to that node in the Inspector.
- Nothing moves: check `timeScale`, keyboard focus and the current sprite coordinate convention.
- Scene fails to load: verify its exact name and that it is stored directly under `Scenes`.
- Audio does not play: pass `0` to `play()` and click inside the game.
- Imported project behaves differently: check the editor version before converting an older project.
