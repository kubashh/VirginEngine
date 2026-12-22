const identifierPattern = /^[A-Za-z_$][\w$]*$/;

// serialize nodes and scenes
export function serializeNode(value: any, key: string = ``): string {
  if (value === undefined) {
    return `undefined`;
  }

  if (value === null) {
    return `null`;
  }

  if (key === `script`) {
    return identifier(value);
  }

  if (typeof value !== `object`) {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    if (key !== `children`) {
      throw new Error(`Unexpected array: ${key}`);
    }

    return `[${value.map((child) => serializeNode(child)).join(`,`)}]`;
  }

  if (key === `audio`) {
    return `{src:${identifier(value.path)},` + `loop:${Boolean(value.loop)}}`;
  }

  if (key === `sprite`) {
    return `{path:${JSON.stringify(value.path)}}`;
  }

  const properties = Object.entries(value)
    .filter(([name, val]) => name !== `type` && val !== undefined)
    .map(([name, val]) => `${JSON.stringify(name)}:${serializeNode(val, name)}`);

  return `{${properties.join(",")}}`;
}

function identifier(value: string): string {
  if (!identifierPattern.test(value)) {
    throw new Error(`Invalid identifier: ${value}`);
  }

  return value;
}

// async function optimizeScenes(scriptsDeclarations: string[], scenes: TObj<TFileScene>): Promise<string[]> {
//   return [];

// const loadSceneCalls = [...validCore.matchAll(/VirginEngine.loadScene\(("|'|`).*("|'|`)\)/g)].map(
//   (m) => m[0],
// );
// console.log(loadSceneCalls);
// }
