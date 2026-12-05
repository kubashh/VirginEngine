# VirginEngine — AI project reference

For coding agents that generate or modify importable VirginEngine projects. Verified against upstream
`0.27.0-dev.18`. Re-check the implementation when the version changes; runtime and exporter take precedence over outdated declarations. This file is intentionally separate from [human-facing docs](docs.md).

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
          "transform": {
            "position": { "x": 0, "y": 0 },
            "rotation": 0,
            "scale": { "x": 1, "y": 1 }
          },
          "Label": {
            "type": "node",
            "active": true,
            "visible": true,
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
    "Assets": {
      "type": "folder",
      "Images": { "type": "folder" },
      "Audio": { "type": "folder" }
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
    "editorVersion": "0.27.0-dev.18"
  }
}
```

Replace the timestamp with Date.now() in generated projects. editorVersion is the engine version, not the game's version. Import through Add project from disk; Test uses generated HTML in an iframe. File > Build exports HTML or JS for an existing canvas if hydrateCanvasId is nonempty. Use a unique gameName if the new project should coexist with another one.

### Tree rules

- Every scene must be directly under files.Scenes; scene key and name should match. Folders use type: "folder"; scenes type: "scene"; nodes type: "node".
- Nest nodes as named object properties, not arrays or a children list. Use ASCII identifiers starting with an uppercase letter for node names (Player, Enemy_01). Runtime detects children by capitalization. Use identifier-safe names for all keys, including assets; the exporter emits unquoted keys.
- Include a complete transform and boolean active/visible fields for every node, even controllers. Components and script keys are lowercase. Positions are absolute engine coordinates, not local offsets.
- Runtime node creation currently ignores serialized active/visible values and initializes both to true. For initial hidden/inactive objects, use node.setVisible(false) or node.setActive(false) in start(). There is no inherited activation or visibility.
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

Audio asset uses type: "audio", src: a data URL, quality: 1. Its referencing node uses audio: { "path": "files.Assets.Audio.Pop", "loop": false }. In this version preprocessing uses if/else-if for sprite/audio: do not combine both on one node. Paths refer to project tree entries, not filesystem URLs. During build used assets are remapped to numeric IDs, unused ones discarded. A script-only string reference does not retain an asset. Use explicit component references on hidden palette nodes for alternate textures. Never assume private numeric asset IDs.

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
- Actual delta API is VirginEngine.updateDelta (nominal seconds), NOT updateTime. At timeScale=1 the target is 60 updates/s.
- timeScale changes both update frequency and updateDelta=1/(60\*scale); these effects mostly cancel for delta-based movement. For gameplay fast-forward use a local speed multiplier or repeated fixed substeps at normal engine speed. For pause use a local flag if controls must remain responsive, since timeScale=0 stops updates and makes delta infinite. Scene loading resets timeScale to 1.
- Normal render order: clear, script render, sprites, text. Performance-info mode also adds an overlay, and its update ordering differs. Script/physics updates require active; all three render passes require active and visible.
- onActivate() and onDeactivate() run whenever setActive(true/false) is called, including repeated calls with the same value. Direct assignment bypasses them. setVisible() does not invoke hooks. Neither flag propagates to children.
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
| wait(ms)                                           | Real-time delay, Promise\<void>                   |
| random(min,max)                                    | Random float [min,max), if max is nonzero         |
| randomInt(min,max)                                 | Floor of random; max exclusive for integer bounds |
| lerp(a,b,t)                                        | New {x,y}, t not clamped                          |

random(max) and randomInt(max) also work with implicit zero lower bound. Two-argument calls with max=0 are broken by the truthiness check; use min + random(-min) for a negative-to-zero interval. API identifiers are lexical globals in generated scripts, not necessarily window properties.

Keys are KeyboardEvent.key strings (ArrowLeft, Enter, a, A, a space for Space); mouse 0=left, 1=middle, 2=right. Input edges are cleared after every update; scene close clears held state and edges. Key repeat can cause repeated down edges. Use isMousePressed(), not legacy isMouseClicked() or mouseButtonsPressed(button); the latter name is an internal Set despite the outdated api.d.ts signature.

Input.mousePosition starts at {x:0,y:0} and is updated on mousemove using clientX/clientY. Convert client coordinates to canvas pixels when the canvas is offset or scaled:

```js
const canvas = Enbeded.ctx.canvas;
const rect = canvas.getBoundingClientRect();
const x = ((Input.mousePosition.x - rect.left) * canvas.width) / rect.width;
const y = ((Input.mousePosition.y - rect.top) * canvas.height) / rect.height;
```

For centered sprites, engineX=Camera.xOffset-x and engineY=Camera.yOffset-y. Text coordinates add to the selected Rect anchor instead. The engine prevents the context menu; it no longer uses right-click as a fullscreen shortcut. Request fullscreen using VirginEngine.setFullScreen(true) from a user gesture, exit with false. The async wrapper does not await the underlying browser promise. Check fullScreen or fullscreenchange; editor iframes may deny fullscreen requests.

## Nodes and components

Node exposes name, id, parent, active, visible, position, rotation, scale, optional rect/text/sprite/physics/audio/animation/collider, setActive(boolean), setVisible(boolean), getChildren(), clone(parent?, name?), destroy(). Access child via this.node.ChildName; sibling via this.node.parent.SiblingName. getChildren() returns direct children. IDs are assigned by runtime. Whole-vector position assignment shifts immediate children; individual fields do not propagate. rotation is degrees normalized to [0,360) and propagated to child rotations, but Sprite ignores it. Whole scale assignment reloads sprite and modifies immediate child scale fields. These are not full recursive local transforms.

active=false skips updates and all native render passes for that node. visible=false skips rendering but allows active nodes to update. Both flags default to true in the runtime regardless of serialized values. Neither propagates to descendants. Use setVisible(false) for hidden object pools, or setActive(false) to suspend updates as well. If a node has to reactivate itself, use an active controller or external event; an inactive node's update() will not run.

clone() returns the new Node; clones reuse names and overwrite the parent's named reference. Keep direct references. Destroying a clone can remove that shared reference. Complex cloning is unreliable because runtime objects are deep-copied; prefer preallocated distinct nodes or simple templates. Only the cloned root's start() is explicitly called. Initial active/visible flags on clones are ignored by createNode(), so set them after cloning or in start(). destroy() recursively destroys children and invokes onDestroy(); do not use destroyed refs. No public factory for arbitrary components; use editor-defined nodes, pools or tested cloning. No automatic audio teardown.

### Sprite

Fields: path, img (HTMLImageElement), w, h; methods reload(), resize(), render(), getProps(). Native draw center: screenX=Camera.xOffset-node.position.x; screenY=Camera.yOffset-node.position.y. Both axes are inverted. Native size at scale (1,1). Sprite does not support rotation, tint, alpha, atlas cropping, or z-index. Draw order follows node list. reload() resizes only if both scale factors differ from 1, and repeated resizing may compound; w/h may differ from actual draw size. Prefer unit scale and pre-sized images.

Changing sprite.path does not load a new image. Workaround: retain explicit Sprite nodes for each alternate image in a palette, then assign visibleNode.sprite.img=paletteNode.sprite.img and call visibleNode.sprite.resize() at unit scale. This is version-specific direct component access. Hide palette nodes in start() with setVisible(false). For native-only rendering, let Sprite/Text render automatically; do not draw their images manually.

### Text

Add both rect and text in the editor/project. Runtime fields value, color, fontSize, textAlign (left/center/right), textBaseline (top/middle/bottom); render() and getProps(). Rect x/y = -1,0,1 select anchors at left/top, center or right/bottom. Text positions ADD to the anchor, opposite Sprite coordinates. Font size is px, not scaled by node.scale.

### Audio

audio.play(0) starts from beginning; play(timeInSeconds), pause(), loop setter, currentTime getter. Playback is gated by first mousedown. Avoid repeatedly queuing sounds before interaction. pause() does not remove a pending queued play. Chromium AudioVE base64-decodes the src and wraps it as PCM WAV: 32 kHz, stereo, signed 16-bit little-endian. Generate raw interleaved PCM for that branch, not MP3 bytes. Firefox instead plays the supplied data URL directly; raw PCM data URL is not generally portable. The editor accepts normal audio uploads and stores their bytes, which does not resolve this mismatch. Test actual browser playback; do not claim cross-browser compatibility. For generated assets use short effects and a loop; if Web Audio is used as a fallback, disclose that it is not native AudioVE. No native volume, mixer, stop or automatic cleanup API is implemented. Use onDestroy() and optionally onDeactivate() to pause owned audio.

### Experimental features

Physics(gravity: boolean) has velocity (scalar), target vector, addForce(vector) adding to target, and interpolation in update(); gravity alters velocity/target.y. Not a complete rigid-body simulation. Collider is empty, no automatic collisions or collision events. Animation has frames/currentFrame/render/start/stop; not called by engine render loop and stop() is empty. Implement collisions/animation in game logic, preferably fixed substeps and swept tests for fast objects.

### Custom drawing when requested

Use Enbeded.ctx directly for both default and hydrated exports. render() receives no context argument. Use save()/restore() and remember automatic Sprite/Text draws occur AFTER script render. Avoid hardcoded window sizes: use canvas dimensions and aspect-preserving letterboxing. For a 16:9 interface with logical dimensions 960x540, scale=Math.min(canvas.width/960,canvas.height/540), center it, and invert that transform for pointer hit tests. The engine resizes the canvas to window.innerWidth/innerHeight; no fixed logical resolution API exists.

## Exporter pitfalls — mandatory validation

The compiler in editor/build/jsCode.ts serializes node trees into JS, strips type fields, resolves enum values and collects script class declarations. It uses String.replace(marker, replacementString), NOT a function replacer. The sequences dollar-dollar, dollar-ampersand, dollar-backtick and dollar-apostrophe in injected source are special replacement tokens. They can mutate source or cause SyntaxError: missing ) after argument list. A currency symbol directly before a quote is a common trigger. Use String.fromCharCode(36) to produce a dollar sign at runtime, or a JS escape such as backslash-u0024 in script source. Check all injected strings, not just class syntax. Avoid literal closing script tags in source because HTML export embeds it in a script tag. Keep identifiers valid, class names unique, paths resolved, and metadata compatible. Use finite numbers; avoid null in nested file trees because preprocessing assumes objects.

Validation order:

1. Parse project JSON, check required fields, scene names, component shapes, unique declarations and reference paths.
2. Decode every referenced data URL and check actual PNG/audio encoding. Do not retain unused resources solely by script paths.
3. Syntax-check script classes AND the post-preprocessing generated JS, including actual String.replace substitutions. Check both Test and production Build paths if available.
4. Import into real editor, click Test, interact with controls, inspect browser console, test resize and scene transitions. Test exported HTML as well. If no editor is available, label mock/browser harness tests accurately.
5. For games, exercise win/loss, restart, pause, input edges, resource limits, audio unlock, multiple difficulty levels and realistic balance. Use object pools for large numbers of dynamic nodes and avoid per-frame image decoding. Verify active/visible initialization and lifecycle cleanup rather than assuming saved flags are applied.

## Implementation sources (relative to this file)

- [Public declarations](../core/api.d.ts)
- [Project defaults](../editor/lib/assets/assets.ts), [types](../editor/lib/consts.ts), [import/save](../editor/ui/LoadData.tsx)
- [Component defaults](../editor/hierarchy/components/componentsLib.tsx), [enum format](../editor/lib/typeInput/EnumInput.tsx)
- [Asset preprocessing](../editor/build/preprocessing.ts), [JS serialization](../editor/build/jsCode.ts), [HTML build](../editor/build/buildProject.ts)
- [Engine loop](../core/classes/VirginEngine.ts), [Input and events](../core/classes/Input.ts), [Scene](../core/classes/Scene.ts), [core entry point](../core/core.ts), [Enbeded](../core/classes/Enbeded.ts)
- [Node](../core/components/Node.ts), [Sprite](../core/components/Sprite.ts), [Text](../core/components/Text.ts), [Audio](../core/components/AudioVE.ts), [Physics](../core/components/Physics.ts)
- [Utilities](../core/util/api.ts), [coordinates](../core/util/basicFunctions.ts), [version](../package.json), [changelog](../.github/CHANGELOG.md)
