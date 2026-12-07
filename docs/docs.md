# VirginEngine game developer guide

For VirginEngine 0.28.0-dev.10, revision `15d5a97`. For the editable JSON format and a complete project, see [the AI reference](ai-reference.md).

## Make a playable counter

1. Open the [editor](https://kubashh.github.io/VirginEngine/), create a project and open its starting scene in **Scenes**.
2. Add a node called **Counter**. Add Text and Script in the Inspector. Set the text color to white and its alignment to center.
3. Paste this class into Script. Choose **Test**, click inside the game and press Space. The number increments each time you release the key.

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

**File → SaveToFile** downloads editable project JSON. **Add project from disk** opens it again. **File → Build** exports a playable game. A text-only game can have empty image and audio folders.

## Scene and script lifecycle

Each script starts with a uniquely named JavaScript class. The engine constructs it without arguments, assigns its owning node to `this.node`, then calls the hooks below. Put per-instance state on `this`.

| Hook                             | When it runs                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| `start()`                        | At scene startup after the hierarchy has been constructed.                            |
| `update()`                       | Once per simulation tick while the node is active. Use for movement, input and rules. |
| `render()`                       | Once per animation frame while active and visible. Use for custom drawing.            |
| `onActivate()`, `onDeactivate()` | During a change through `setActive(boolean)`, before the flag changes.                |
| `onDestroy()`                    | During teardown. Cancel timers and release script-owned resources here.               |

`await VirginEngine.loadScene("MainScene")` closes the current scene and starts the named scene. Use an existing scene key. During scene startup use `this.node` or pass an explicit parent when spawning. The engine installs the new scene as current after its startup hooks run. `VirginEngine.quit()` stops the loop and closes the scene.

## Timing, input and drawing

- At the default `VirginEngine.timeScale = 1`, the engine targets 60 updates per second. Multiply speeds by `VirginEngine.updateDelta` for displacement per update. A positive scale changes tick frequency and inversely changes the delta. Setting it to zero pauses simulation updates while rendering continues.
- `Timer.create(callback, seconds, repeating = false)` uses simulation delta. Supply a positive finite duration. Keep the handle and call `handle.destory()` (current spelling) to cancel. Scene changes do not clear all timers. `await wait(ms)` uses browser milliseconds and can resume after a scene change.
- `Input.isKeyPressed(key)` checks a held key. `isKeyDown` and `isKeyUp` check transitions accumulated for this update. Values follow browser `event.key`, including `"ArrowLeft"` and `" "`. Keyboard auto-repeat can produce additional down events.
- `Input.isMousePressed(button)`, `isMouseDown` and `isMouseUp` accept 0 for left, 1 for middle and 2 for right. `Input.mousePosition` contains viewport client coordinates.
- `VirginEngine.fullScreen` reads the browser fullscreen state. Call `VirginEngine.setFullScreen(true)` from a user gesture and handle the returned promise. Pass `false` to exit.
- `random(min, max)` returns a float and `randomInt(min, max)` floors it. The upper endpoint is exclusive for increasing bounds. A falsy upper bound takes the single-argument branch, so avoid using zero as the upper endpoint. `lerp(a, b, t)` returns a new interpolated two-dimensional vector.

The engine clears the canvas, then draws all script renders, all sprites and finally all text. Custom rendering uses `Enbeded.ctx` (current spelling). Canvas coordinates start at the upper left.

```js
class Crosshair {
  render() {
    const ctx = Enbeded.ctx;
    const { x, y } = Input.mousePosition;
    ctx.save();
    ctx.fillStyle = "orange";
    ctx.fillRect(x - 2, y - 2, 4, 4);
    ctx.restore();
  }
}
```

## Nodes and prefabs

Use `node.children` for direct children and `node.parent` for the parent. To find a named child, use `node.children.find((child) => child.name === "Label")`. Migrate old `node.Label` calls to an array or script-class lookup. `getChildByClass(MyScript)` returns the first matching direct child's **script instance** or null. `getChildrenByClass(MyScript)` returns all matching instances. Use unique names under each parent.

Create a node prefab named **Token** in the **Prefabs** folder and set its transform and sprite. In a controller script, spawn an instance with the exact literal file path:

```js
class TokenSpawner {
  start() {
    const token = Node.create({ ...file("files.Prefabs.Token"), name: "FirstToken" }, this.node);
    token.position = { x: 40, y: 0 };
  }
}
```

`Node.create(props, parent?)` constructs the hierarchy and takes the name from `props.name`. It does not itself call script startup hooks. The scene startup loop can also visit newly appended nodes, so **omit the manual startup call when spawning inside scene startup**. For a spawn during gameplay, initialize any scripted descendants as well. `node.clone(parent?)` preserves the name and calls the cloned scripts' startup hooks. Use a prefab for complex hierarchies because this revision can register cloned children twice and omits components such as Audio and Physics. `node.destroy()` recursively destroys descendants. In this revision individual destruction can leave stale entries in the parent's children array.

Assign a whole `position` vector to shift immediate children by the displacement. Changing `position.x` directly moves only that node. Rotation is in degrees. Whole-vector scale assignment updates immediate child scale fields and reloads the node's sprite. Visibility and activation apply to each node individually. Use the setter methods to keep the runtime update and sprite lists synchronized. Use `setVisible(false)` to hide while continuing updates, and `setActive(false)` to suppress both. Serialized flags and z-index are currently ignored during creation. Assigning `zIndex` also leaves draw order unchanged.

## Components

| Component              | Working behavior                                                                                                                                                                                                                    |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rect and Text          | Rect anchors use −1, 0 and 1 for left/center/right or top/middle/bottom. Text adds node position to that anchor. Change `node.text.value`, `color`, `fontSize`, `textAlign` or `textBaseline`.                                      |
| Sprite                 | Assign an image asset in the Inspector. The sprite center is the viewport center minus node position. Positive X moves it left, positive Y up. Rotation is in degrees around the sprite center. Single-axis scaling can be skipped. |
| Audio                  | Attach an audio asset. `node.audio.play(0)` starts at the beginning, `pause()` pauses, `currentTime` reads seconds, and assigning `loop` changes looping. Playback requests queue until a mouse press.                              |
| Physics                | `gravity` changes vertical velocity each update. `addForce({ x, y })` shifts a target position and each update interpolates toward it. The initial target is assigned asynchronously.                                               |
| Collider and Animation | Collider has no collision query or response. Animation stores frames, but the normal render loop does not advance it. Implement game-specific hit tests or frame selection in scripts.                                              |

## Configure and export

Set `startingSceneName` to a direct child of Scenes. Set `gameName`, `version`, `author` and `description` for the project. Set `iconPath` to an image path such as `files.Assets.Images.Icon`, or use an empty string. `devPerformanceInfo` enables the development overlay.

`viewportSize` accepts a preview size such as `1920x1080`, or a width range such as `1920-2400x1080`. The Test window derives aspect-ratio presets from this value. The exported runtime sizes its canvas to the browser window. Use anchors or canvas dimensions for responsive positioning.

Leave `hydrateCanvasId` empty to build standalone HTML. Set it to the ID of an existing canvas to build production JavaScript and load the script after the canvas. Editor Test always generates HTML. From a matching checkout with Bun, dependencies and the built core, run:

```sh
bun package/virginengine.ts build MyGame.virginengine MyGame.html
```

For hydration, use a .js output path. Add `--dev` for development HTML. If Test shows a blank game, first check the starting scene, browser console, named script classes and exact asset paths. A broken image can stall startup because the loader only resolves on successful load. If a valid nested script triggers the exporter's class-keyword error, move it onto a top-level controller and access the child through `children`.
