import { Camera } from "./values/consts";
import { onresize } from "./util/basicFunctions";
import { __loadSceneLowLevel, lerp, random, randomInt, wait } from "./util/api";
import { run, VirginEngine } from "./classes/VirginEngine";
import { Enbeded } from "./classes/Enbeded";
import { Input } from "./classes/Input";
import { Timer } from "./classes/Timer";

window.addEventListener(`resize`, onresize);
onresize();

window.addEventListener(`close`, () => VirginEngine.quit());

// run
await run();

// this prevent removing API by Bun build
export {
  // this is for buildProject function only!
  __loadSceneLowLevel,
  // util API
  lerp,
  random,
  randomInt,
  wait,
  // Namespace-like API
  Camera,
  Enbeded,
  Input,
  Timer,
  VirginEngine,
};
