# VirginEngine

This is npm adaptation for VirginEngine

Mostly for building VirginEngine projects without brouser using cli

```sh
# without package.json
bun x virginengine build <input_path> <output_path>
npx virginengine build <input_path> <output_path>

# with package.json
bun bun build
```

### Automatic build with GitHub Pages

**package.json**

```json
{
  "name": "my-app",
  "scripts": {
    "build": "virginengine build my_project_path"
  },
  "devDependencies": {
    "virginengine": "latest"
  }
}
```

**/home/jakub/git/VirginEngine/.github/workflows/deploy.yml**

```yml
name: Deploy

permissions: write-all

on:
  push:
    branches:
      - main

jobs:
  deploy:
    name: Deploy
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repo
        uses: actions/checkout@v4

      - name: Setup Bun
        uses: oven-sh/setup-bun@v2

      - name: Install dependencies
        run: bun i

      - name: Build project
        run: bun run build

      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## Licenses

VirginEngin in under MIT license but depends on

- React - MIT (editor)
- TailwindCSS - MIT (editor)
- Terser - BSD-2-Clause (buildProject)
