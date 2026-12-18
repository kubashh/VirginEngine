# VirginEngine

Simple JS game engine for fast 2D web games

## Documentation

[Docs for Human and AI](https://github.com/kubashh/VirginEngine/blob/main/docs/docs.md)
[Docs for AI](https://github.com/kubashh/VirginEngine/blob/main/docs/ai-reference.md)

## AI Usage

### In Project

- Documentation
- AI reference
- TODO
- Tests

### In Game Development

For VirginEngine games you can use AI, but you must link them documentation and ai reference

```md
[Documentation](https://github.com/kubashh/VirginEngine/blob/main/docs/docs.md)
[AI Reference](https://github.com/kubashh/VirginEngine/blob/main/docs/ai-reference.md)
```

## Scripting Stardants

### Before Every Commit

- read this `README.md`
- check that code pass `Scripting standarts`
- run `bun run build`
- check and update `.github/CHANGELOG.md`

### Basic Standarts

- no `export default`
- no `import type { X }` (use `import { type X }`)
- classes | ReactComponents | types - PascalCase
- variables | properties | functions | methods | objects - camelCase
- In every function use expicit return type exept constructors, setters, function components and arrow functions

### Project Structure

- **/.github/CHANGELOG.md** - changelog, devlog and todo
- **/core/** - engine core (with API's)
- **/editor/** - editor
- **/package/** - npm package for building with runtime (no browser)
- **/scripts/** - build core, build editor (with core), custom plugins, scripts (dev, build, deploy)
- **/shared/** - shared code and types. `core api declarations` `minify html/css/js` `apiList`

### `editor` Import Order

1. external libs like `react`
2. enbeded files like `img.png` `package.json`
3. code from `shared/`
4. code from `editor/build/`
5. code from `editor/lib/assets/`
6. code from `editor/lib/` - `types` `idb` `signal` `consts` `editorfs` `util` `hooks`
7. code from `editor/lib/typeInput/`
8. code from `editor/lib/components/`
9. code from `editor/lib/docs/`
10. code from `editor/hierarchy/`
11. code from `editor/files/`
12. code from `editor/inspector/`
13. code from `editor/ui/`

### Used Html Tags

Project uses only those html tags, because of styles optimizations and code consistency

- `div` `html` `head` `body` `iframe` `a` `meta` `title` `link` `script` `header` `main` `h1` `h2` `h3` `button` `input` `textarea` `img` `label` `section` `select` `option` `span` `code` `pre` `canvas` `audio`

## Licenses

VirginEngin in under MIT license but depends on

- React - MIT (editor)
- TailwindCSS - MIT (editor)
- Terser - BSD-2-Clause (buildProject)
