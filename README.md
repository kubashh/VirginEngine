# VirginEngine

Simple JS game engine for fast 2D web games

## Documentation

[/editor/lib/assets/docs.md](https://github.com/kubashh/VirginEngine/blob/main/editor/lib/assets/docs.md)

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

### Project Structure

- /.github/CHANGELOG.md - changelog, devlog and todo
- /core - engine core
- /editor - editor
- /package - npm package for building with runtime (no browser)
- /scripts - build core, build editor (with core), custom plugins, scripts (dev, build, deploy)

### `editor` Import Order

1. external libs like `react`
2. enbeded files like `img.png` `package.json`
3. code from `editor/build/`
4. code from `editor/lib/assets/`
5. code from `editor/lib/` - `core` `idb` `signal` `consts` `util` `hooks`
6. code from `editor/lib/typeInput/`
7. code from `editor/lib/components/`
8. code from `editor/lib/docs/`
9. code from `editor/hierarchy/`
10. code from `editor/files/`
11. code from `editor/inspector/`
12. code from `editor/ui/`

### Used Html Tags

Project uses only those html tags, because of styles optimizations and code consistency

- `div` `html` `head` `body` `iframe` `a` `meta` `title` `link` `script` `header` `main` `h1` `h2` `h3` `button` `input` `textarea` `img` `label` `section` `select` `option` `span` `code` `pre` `canvas` `audio`
