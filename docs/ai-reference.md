# VirginEngine — AI project reference

For coding agents that generate or modify importable VirginEngine projects. This reference describes `0.27.1-dev.3` as implemented in [commit `68b229a`](https://github.com/kubashh/VirginEngine/commit/68b229a23214e6e4119a5b3323726aa3e6d787f2). Use the runtime and exporter to resolve discrepancies with the declarations. See [VirginEngine Docs](docs.md) for editor and scripting guidance.

## Project format

Deliver a UTF-8 JSON file named `*.virginengine`, not HTML renamed to that extension. Use JSON.stringify or a proper JSON encoder. No comments, undefined, NaN, functions outside script strings, or trailing commas. A minimal complete project:

```json
{
  "files": {
    "type": "folder",
    "Scenes": {
      "type": "folder",
      "MainScene": {
        "type": "scene",
        "name": "MainScene",
        "Controller": {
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
          "Label": {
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
              "x": {
                "type": "enum",
                "options": [-1, 0, 1],
                "selected": 0
              },
              "y": {
                "type": "enum",
                "options": [-1, 0, 1],
                "selected": 0
              }
            },
            "text": {
              "value": "Hello VirginEngine",
              "color": "#ffffff",
              "fontSize": 24,
              "textAlign": {
                "type": "enum",
                "options": ["left", "center", "right"],
                "selected": "center"
              },
              "textBaseline": {
                "type": "enum",
                "options": ["bottom", "middle", "top"],
                "selected": "middle"
              }
            }
          },
          "script": "class HelloController {\n  start() { this.elapsed = 0; }\n  update() { this.elapsed += VirginEngine.updateDelta; this.node.Label.text.value = 'Time: ' + Math.floor(this.elapsed); }\n}",
          "sprite": {
            "color": "",
            "path": "files.Assets.Images.Pixel"
          },
          "audio": {
            "loop": false,
            "path": "files.Assets.Audio.Silence"
          }
        }
      }
    },
    "Assets": {
      "type": "folder",
      "Images": {
        "type": "folder",
        "Pixel": {
          "type": "img",
          "quality": 1,
          "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg=="
        }
      },
      "Audio": {
        "type": "folder",
        "Silence": {
          "type": "audio",
          "src": "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAIAAH0AAAD0AQAEABAAZGF0YQQAAAAAAAAA"
        }
      }
    }
  },
  "config": {
    "gameName": "HelloVirginEngine",
    "version": "1.0.0",
    "author": "YourNick",
    "description": "Minimal native project",
    "startingSceneName": "MainScene",
    "hydrateCanvasId": "",
    "devPerformanceInfo": false
  },
  "metadata": {
    "modifiedDate": 1780000000000,
    "editorVersion": "0.27.1-dev.3"
  }
}
```

This project displays an elapsed-seconds label. Its transparent pixel and silent audio asset give the exporter a used entry in each media table. With either table empty, the current serializer emits invalid JavaScript.

Set `metadata.modifiedDate` to `Date.now()` when generating a project. Set `metadata.editorVersion` to the target editor release and `config.version` to the game's version. `config.startingSceneName` must match a key under `files.Scenes`. Use a unique `config.gameName` for projects that should coexist in the editor's local storage.

Use **Add project from disk** to import, **Test** to preview generated HTML in an iframe, and **File → SaveToFile** to download the project JSON. **File → Build** exports standalone HTML with an empty `hydrateCanvasId`. A nonempty ID produces production JavaScript for a canvas already present in the host page. The engine sizes the canvas to the window. `devPerformanceInfo` applies only to development builds. From a matching checkout with dependencies installed and core built, use `bun package/virginengine.ts build MyGame.virginengine MyGame.html`. For hydrated production output use a `.js` path. `--dev` outputs HTML regardless of `hydrateCanvasId`.

### Tree rules

- Every scene must be directly under files.Scenes; scene key and name should match. Folders use type: "folder"; scenes type: "scene"; nodes type: "node".
- Nest nodes as named object properties, not arrays or a children list. Use ASCII identifiers starting with an uppercase letter for node names (Player, Enemy_01). Runtime detects children by capitalization. Use identifier-safe names for all keys, including assets; the exporter emits unquoted keys.
- Include a complete `transform`, boolean `active` and `visible`, and numeric `zIndex` for each node to match the editor schema. Components and script keys are lowercase. Positions use absolute engine coordinates.
- Runtime nodes initialize `active: true`, `visible: true` and `zIndex: 0` regardless of serialized values. Call `setVisible(false)` or `setActive(false)` in `start()` for an initially hidden or inactive node. Activation and visibility apply per node. The runtime exposes `zIndex`, but setting it does not change order in this release.
- Put custom runtime data on script instances. Arbitrary serialized node props are not copied to the runtime node; some custom strings are emitted as raw JavaScript.
- Enum fields have type, options and selected; the exporter emits the selected value. Use the editor's enum shape for rect and text alignment, not plain runtime values.

### Embedded resources

Image asset under files.Assets.Images.PlayerImage:

```json
{ "type": "img", "src": "data:image/png;base64,REPLACE_WITH_REAL_PNG_BYTES", "quality": 1 }
```

Replace the placeholder with actual valid PNG data. quality=1 preserves bytes/transparency; lower quality may trigger JPEG conversion. Assets load before scene start; broken images can stall initialization (no image onerror handler).

Node component:

```json
{ "sprite": { "color": "", "path": "files.Assets.Images.PlayerImage" } }
```

An audio asset uses `type: "audio"` and a data URL in `src`. The referencing node uses `audio: { "path": "files.Assets.Audio.Pop", "loop": false }`. A single node may reference both media types. The preprocessor rewrites each path independently. Paths identify project tree entries. The build assigns numeric IDs to assets referenced by components and drops unused assets. Use explicit component references on hidden palette nodes to retain alternate textures. Treat the assigned IDs as build internals.

### Prefab expansion

Store a prefab as a `type: "node"` under a folder outside `files.Scenes`. Use the same transform and component fields as a scene node. In scene scripts write the literal call exactly as shown, with the full `files.` prefix. The preprocessor recognizes backticks and single quotes without added whitespace.

```js
class SpawnToken {
  start() {
    const props = file(`files.Assets.Prefabs.Token`);
    const token = Node.create({ ...props, parent: this.node }, "Token01");
    token.position = { x: 16, y: 0 };
  }
}
```

This snippet requires a prefab named Token. Sprite and audio paths inside the prefab are rewritten to asset IDs. Prefabs are emitted as JSON constants. A prefab's script remains a string, which cannot be constructed by `Node.create`, and serialized enums remain objects. Use plain transform/media prefabs, or attach a runtime class and supply resolved enum values when creating an instance. `file()` has no runtime implementation for variables, computed strings, images or audio. A double-quoted prefab path currently produces invalid JavaScript. Any script containing `file(` can retain every indexed prefab in the output.

## Runtime scripting

```js
class PlayerController {
  start() {
    this.speed = 120;
  }

  update() {
    if (Input.isKeyPressed("ArrowRight")) {
      this.node.position.x -= this.speed * VirginEngine.updateDelta;
    }
  }

  onDestroy() {
    // Cancel owned timers/listeners and pause owned audio here.
  }
}
```

- A script is a JSON string beginning exactly with class and containing a named JavaScript class. No imports, exports, TypeScript syntax, leading comments, or top-level declarations. Use globally unique class names across all scenes; duplicate declarations cause build syntax errors.
- this.node is assigned before start(). The scene creates all nodes then invokes start(); cloning invokes start() on the cloned root. update() runs on the fixed simulation loop, render() on animation frames with no arguments. All lifecycle hooks are optional.
- Use `VirginEngine.updateDelta` for nominal seconds per simulation step. At `timeScale = 1`, the target is 60 updates per second.
- timeScale changes both update frequency and updateDelta=1/(60\*scale); these effects mostly cancel for delta-based movement. For gameplay fast-forward use a local speed multiplier or repeated fixed substeps at normal engine speed. For pause use a local flag if controls must remain responsive, since timeScale=0 stops updates and makes delta infinite. Scene loading resets timeScale to 1.
- Engine timers run first. Normal update order after timers is physics, then script updates. Performance-info mode runs script updates first. Render order is clear, script render, sprites, text, then the optional performance overlay. Updates require `active`. All three node render passes require `active` and `visible`.
- onActivate() and onDeactivate() run only when setActive(true/false) changes the value, before the new flag is stored. Direct assignment bypasses them. setVisible() does not invoke hooks. Neither flag propagates to children.
- onDestroy() runs during destruction, including scene transitions, after children are destroyed. Remove owned DOM listeners, intervals, timers and pause audio explicitly. Active/visible flags do not automatically pause audio. Avoid queuing audio before the first interaction if its owner might be destroyed.

## Available API

| API                                                | Meaning                                           |
| -------------------------------------------------- | ------------------------------------------------- |
| VirginEngine.updateDelta                           | Nominal seconds per simulation update             |
| VirginEngine.timeScale                             | Scheduling scale; see caveat above                |
| VirginEngine.fullScreen                            | Read-only boolean; current document fullscreen    |
| VirginEngine.setFullScreen(show)                   | Request fullscreen (true) or exit (false)         |
| VirginEngine.loadScene(name)                       | Promise\<void>; closes old scene, loads exact key |
| VirginEngine.quit()                                | Stops simulation/rendering and closes scene       |
| Camera.xOffset, Camera.yOffset                     | Half canvas width/height; updated on resize       |
| Input.mousePosition                                | Last viewport mouse position {x,y}, in client px  |
| Input.isKeyPressed(key)                            | Currently held                                    |
| Input.isKeyDown(key), Input.isKeyUp(key)           | Press/release since last update                   |
| Input.isMousePressed(button)                       | Currently held                                    |
| Input.isMouseDown(button), Input.isMouseUp(button) | Press/release edge                                |
| Enbeded.ctx                                        | Engine CanvasRenderingContext2D (exact spelling)  |
| Timer.create(cb, seconds, repeating = false)       | Simulation timer. Cancel with handle.destory()    |
| wait(ms)                                           | Real-time delay, Promise\<void>                   |
| random(min,max)                                    | Random float [min,max), if max is nonzero         |
| randomInt(min,max)                                 | Floor of random; max exclusive for integer bounds |
| lerp(a,b,t)                                        | New {x,y}, t not clamped                          |

Pass a finite positive duration to `Timer.create`. One-shot timers remove themselves before the callback. A repeating timer fires at most once per update. Timer registration survives scene changes, so store its handle and call `handle.destory()` in `onDestroy()`. In this version `handle.destroy` is null. `wait(ms)` uses browser time and continues while updates are paused.

random(max) and randomInt(max) also work with implicit zero lower bound. Two-argument calls with max=0 are broken by the truthiness check; use min + random(-min) for a negative-to-zero interval. API identifiers are lexical globals in generated scripts, not necessarily window properties.

Keys are KeyboardEvent.key strings (ArrowLeft, Enter, a, A, a space for Space); mouse 0=left, 1=middle, 2=right. Input edges are cleared after every update; scene close clears held state and edges. Key repeat can cause repeated down edges. Use isMousePressed(), not legacy isMouseClicked() or mouseButtonsPressed(button); the latter name is an internal Set despite the outdated api.d.ts signature.

Input.mousePosition starts at {x:0,y:0} and is updated on mousemove using clientX/clientY. Convert client coordinates to canvas pixels when the canvas is offset or scaled:

```js
const canvas = Enbeded.ctx.canvas;
const rect = canvas.getBoundingClientRect();
const x = ((Input.mousePosition.x - rect.left) * canvas.width) / rect.width;
const y = ((Input.mousePosition.y - rect.top) * canvas.height) / rect.height;
```

For centered sprites, engineX=Camera.xOffset-x and engineY=Camera.yOffset-y. Text coordinates add to the selected Rect anchor instead. The engine prevents the context menu; it no longer uses right-click as a fullscreen shortcut. Request fullscreen using VirginEngine.setFullScreen(true) from a user gesture, exit with false. The method returns the browser promise. Handle rejection if the browser or iframe denies the request.

## Nodes and components

Runtime fields include `name`, `id`, `parent`, `active`, `visible`, `zIndex`, `position`, `rotation`, `scale` and the optional components `rect`, `text`, `sprite`, `physics`, `audio`, `animation` and `collider`. Access a child as `this.node.ChildName` or a sibling as `this.node.parent.SiblingName`. `getChildren()` returns direct children. IDs are assigned at runtime. Assign the entire `position` vector to shift immediate children. Mutating a single axis changes only that node. Rotation is normalized to `[0, 360)` degrees and propagates through child rotation setters. Text rotates around its anchor. Sprite rotates around its center with an erroneous extra factor of π. Whole-vector scale assignment reloads the node's Sprite and changes immediate child scale fields.

active=false skips updates and all native render passes for that node. visible=false skips rendering but allows active nodes to update. Both flags default to true in the runtime regardless of serialized values. Neither propagates to descendants. Use setVisible(false) for hidden object pools, or setActive(false) to suspend updates as well. If a node has to reactivate itself, use an active controller or external event; an inactive node's update() will not run.

- `clone(parent?, name?)` returns the new node. It defaults to the source parent and name. Pass a unique uppercase-initial name under that parent, for example `template.clone(template.parent, "Enemy01")`, to keep both named references. Only the clone's root script has `start()` invoked explicitly. Prefer a scene-defined pool for complex components or subtrees. Set initial runtime flags after cloning or in `start()`.
- `destroy()` destroys descendants, calls `onDestroy()`, and deletes the named entry from the parent. Use `destroy()` in scripts. The `destoy` spelling in `core/api.d.ts` is a declaration typo.
- `Node.create(props, name?)` is the runtime factory. Supply a complete `transform`, a `parent` for scene ownership, and a unique child name. Use plain runtime component props and a class constructor for `props.script`. It constructs the script instance and assigns `this.node`; direct calls after scene initialization leave `start()` to the caller. Prefer scene-defined nodes for media because the factory expects built asset IDs.
- `zIndex` stores a number. The setter calls `nodes.toSorted(...)` and discards the result. Draw order stays in node-list order within the separate script, Sprite and Text passes. Handle ordered layers in a single `render()` if the project needs them.

### Sprite

The public asset field is `path`. Image and cached bounds are private implementation details. Methods are `reload()`, `resize()`, `render()` and `getProps()`. The draw center is `(Camera.xOffset - node.position.x, Camera.yOffset - node.position.y)`. `reload()` resizes only when both scale factors differ from `1`. Repeated resizing may compound and `w`/`h` can differ from the actual draw size. Use unit scale and pre-sized images for predictable sizing. Implement rotation, tint, alpha and atlas cropping in custom drawing when needed.

Changing `sprite.path` alone leaves the original image attached. To switch appearances using public operations, prepare separate sprite nodes and toggle their visibility. Native Sprite and Text components draw automatically.

### Text

Add both rect and text in the editor/project. Runtime fields value, color, fontSize, textAlign (left/center/right), textBaseline (top/middle/bottom); render() and getProps(). Rect x/y = -1,0,1 select anchors at left/top, center or right/bottom. Text positions ADD to the anchor, opposite Sprite coordinates. Font size is px, not scaled by node.scale.

### Audio

audio.play(0) starts from beginning; play(timeInSeconds), pause(), loop setter, currentTime getter. Playback is gated by first mousedown. Avoid repeatedly queuing sounds before interaction. pause() does not remove a pending queued play. Chromium AudioVE base64-decodes the src and wraps it as PCM WAV: 32 kHz, stereo, signed 16-bit little-endian. Generate raw interleaved PCM for that branch, not MP3 bytes. Firefox instead plays the supplied data URL directly; raw PCM data URL is not generally portable. The editor accepts normal audio uploads and stores their bytes, which does not resolve this mismatch. Test actual browser playback; do not claim cross-browser compatibility. No native volume, mixer, stop or automatic cleanup API is implemented. Use onDestroy() and optionally onDeactivate() to pause owned audio.

### Experimental features

Physics(gravity: boolean) has velocity (scalar), target vector, addForce(vector) adding to target, and interpolation in update(); gravity alters velocity/target.y. Not a complete rigid-body simulation. Collider is empty, no automatic collisions or collision events. Animation has frames/currentFrame/render/start/stop; not called by engine render loop and stop() is empty. Implement collisions/animation in game logic, preferably fixed substeps and swept tests for fast objects.

### Custom drawing when requested

Use Enbeded.ctx directly for both default and hydrated exports. render() receives no context argument. Use save()/restore() and remember automatic Sprite/Text draws occur AFTER script render. Avoid hardcoded window sizes: use canvas dimensions and aspect-preserving letterboxing. For a 16:9 interface with logical dimensions 960x540, scale=Math.min(canvas.width/960,canvas.height/540), center it, and invert that transform for pointer hit tests. The engine resizes the canvas to window.innerWidth/innerHeight; no fixed logical resolution API exists.

## Exporter pitfalls — mandatory validation

The compiler in `editor/build/jsCode.ts` emits JavaScript object literals, resolves scene enums and prepends scene script classes as declarations. Keys appear unquoted. Template substitution uses string replacements for the scene table, media tables, canvas ID and starting scene. JavaScript replacement sequences such as `$&` and `$'` can alter injected values in those tables. Script class declarations are prepended separately. Avoid a literal closing script tag anywhere in embedded HTML script content. Use finite numbers and avoid nulls in the file tree.

Validation order:

1. Parse project JSON, check required fields, scene names, component shapes, unique declarations and reference paths.
2. Decode every referenced data URL and check actual PNG/audio encoding. Do not retain unused resources solely by script paths.
3. Syntax-check script classes AND the post-preprocessing generated JS, including actual String.replace substitutions. Check both Test and production Build paths if available.
4. Import into real editor, click Test, interact with controls, inspect browser console, test resize and scene transitions. Test exported HTML as well. If no editor is available, label mock/browser harness tests accurately.
5. Exercise the game’s controls, scene changes and restart flow. Check initial visibility and activation, timer cancellation and audio unlock against the intended behavior.

## Implementation sources (relative to this file)

- [Public declarations](../core/api.d.ts)
- [Project defaults](../editor/lib/assets/assets.ts), [types](../editor/lib/consts.ts), [import/save](../editor/ui/LoadData.tsx)
- [Component defaults](../editor/hierarchy/components/componentsLib.tsx), [enum format](../editor/lib/typeInput/EnumInput.tsx)
- [Asset preprocessing](../editor/build/preprocessing.ts), [JS serialization](../editor/build/jsCode.ts), [HTML build](../editor/build/buildProject.ts)
- [Engine loop](../core/classes/VirginEngine.ts), [Timers](../core/classes/Timer.ts), [Input and events](../core/classes/Input.ts), [Scene](../core/classes/Scene.ts), [core entry point](../core/core.ts), [Enbeded](../core/classes/Enbeded.ts)
- [Node](../core/components/Node.ts), [Sprite](../core/components/Sprite.ts), [Text](../core/components/Text.ts), [Audio](../core/components/AudioVE.ts), [Physics](../core/components/Physics.ts)
- [Utilities](../core/util/api.ts), [coordinates](../core/util/basicFunctions.ts), [version](../package.json), [changelog](../.github/CHANGELOG.md)
