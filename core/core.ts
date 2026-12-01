import { Camera, events, eventsHover } from "./values/consts";
import { onresize } from "./util/basicFunctions";
import { lerp, random, randomInt, wait } from "./util/api";
import { VirginEngine } from "./classes/VirginEngine";

// window events

window.addEventListener(`mousedown`, () => (eventsHover.click = true));
window.addEventListener(`mouseup`, () => delete eventsHover.click);

window.addEventListener(`click`, () => (events.click = true));

window.addEventListener(`keydown`, ({ key }) => (events[key] = eventsHover[key] = true));
window.addEventListener(`keyup`, ({ key }) => delete eventsHover[key]);

window.addEventListener(`contextmenu`, (e) => {
  e.preventDefault();

  !document.fullscreenElement ? document.documentElement.requestFullscreen() : document.exitFullscreen();
});

window.addEventListener(`resize`, onresize);
onresize();

window.addEventListener(`close`, VirginEngine.quit);

// run
VirginEngine.run();

// this prevent removing API by Bun build
export { Camera, lerp, random, randomInt, wait, VirginEngine };
