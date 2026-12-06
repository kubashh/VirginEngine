import { Camera } from "./values/consts";
import { onresize } from "./util/basicFunctions";
import { lerp, random, randomInt, wait } from "./util/api";
import { run, VirginEngine } from "./classes/VirginEngine";
import { Enbeded } from "./classes/Enbeded";
import { Input } from "./classes/Input";
import { Timer } from "./classes/Timer";

window.addEventListener(`resize`, onresize);
onresize();

window.addEventListener(`close`, VirginEngine.quit);

// run
run();

// this prevent removing API by Bun build
export { lerp, random, randomInt, wait, Camera, Enbeded, Input, Timer, VirginEngine };
