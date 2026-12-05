import { Camera } from "./values/consts";
import { onresize } from "./util/basicFunctions";
import { lerp, random, randomInt, wait } from "./util/api";
import { VirginEngine } from "./classes/VirginEngine";
import { Input } from "./classes/Input";
import { Enbeded } from "./classes/Enbeded";

window.addEventListener(`resize`, onresize);
onresize();

window.addEventListener(`close`, VirginEngine.quit);

// run
VirginEngine.run();

// this prevent removing API by Bun build
export { Camera, lerp, random, randomInt, wait, Enbeded, Input, VirginEngine };
