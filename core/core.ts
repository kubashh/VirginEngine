import { Camera } from "./values/consts";
import { onresize } from "./util/basicFunctions";
import { lerp, random, randomInt, wait } from "./util/api";
import { VirginEngine } from "./classes/VirginEngine";
import { Input } from "./classes/Input";

// events
// all mouseButtonsPressed and keysPressed will be cleared afret every update

window.addEventListener(`mousedown`, (event: MouseEvent) => {
  Input.mouseButtonsClicked.add(event.button);
  Input.mouseButtonsDown.add(event.button);
});

window.addEventListener(`mouseup`, (event: MouseEvent) => {
  Input.mouseButtonsClicked.delete(event.button);
  Input.mouseButtonsUp.add(event.button);
});

window.addEventListener(`keydown`, (event: KeyboardEvent) => {
  if (event.ctrlKey && event.key === `s`) event.preventDefault();
  Input.keysPressed.add(event.key);
  Input.keysDown.add(event.key);
});
window.addEventListener(`keyup`, (event: KeyboardEvent) => {
  Input.keysPressed.delete(event.key);
  Input.keysUp.add(event.key);
});

// legacy Input System, maybe it will returned in future so do not delete this comments until 1.0 releace and Input standardization
// window.addEventListener(`mousedown`, () => (eventsHover.click = true));
// window.addEventListener(`mouseup`, () => delete eventsHover.click);

// window.addEventListener(`click`, () => (events.click = true));

// window.addEventListener(`keydown`, ({ key }) => (events[key] = eventsHover[key] = true));
// window.addEventListener(`keyup`, ({ key }) => delete eventsHover[key]);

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
export { Camera, lerp, random, randomInt, wait, Input, VirginEngine };
