import { type Vector2 } from "../values/consts";

const keysPressed: Set<string> = new Set(); // currently held
export const keysDown: Set<string> = new Set(); // newly pressed this frame
export const keysUp: Set<string> = new Set(); // newly pressed this frame

// in mouse 0 - left, 1 - middle, 2 - right
const mouseButtonsPressed: Set<number> = new Set();
export const mouseButtonsDown: Set<number> = new Set();
export const mouseButtonsUp: Set<number> = new Set();

export function clearInput(): void {
  keysPressed.clear();
  keysDown.clear();
  keysUp.clear();
  mouseButtonsPressed.clear();
  mouseButtonsDown.clear();
  mouseButtonsUp.clear();
}

export class Input {
  public static mousePosition: Vector2 = { x: 0, y: 0 };

  public static isKeyPressed(key: string): boolean {
    return keysPressed.has(key);
  }

  public static isKeyDown(key: string): boolean {
    return keysDown.has(key);
  }

  public static isKeyUp(key: string): boolean {
    return keysUp.has(key);
  }

  public static isMousePressed(button: number): boolean {
    return mouseButtonsPressed.has(button);
  }

  public static isMouseDown(button: number): boolean {
    return mouseButtonsDown.has(button);
  }

  public static isMouseUp(button: number): boolean {
    return mouseButtonsUp.has(button);
  }
}

// events
// all keysPressed and mouseButtonsPressed will be cleared after every update

window.addEventListener(`keydown`, (event: KeyboardEvent) => {
  if (event.ctrlKey && event.key === `s`) event.preventDefault();
  keysPressed.add(event.key);
  keysDown.add(event.key);
});
window.addEventListener(`keyup`, (event: KeyboardEvent) => {
  keysPressed.delete(event.key);
  keysUp.add(event.key);
});

window.addEventListener(`mousedown`, (event: MouseEvent) => {
  mouseButtonsPressed.add(event.button);
  mouseButtonsDown.add(event.button);
});
window.addEventListener(`mouseup`, (event: MouseEvent) => {
  mouseButtonsPressed.delete(event.button);
  mouseButtonsUp.add(event.button);
});

window.addEventListener(`mousemove`, (e) => {
  Input.mousePosition = { x: e.clientX, y: e.clientY };
});

// legacy Input System, maybe it will returned in future so do not delete this comments until 1.0 releace and Input standardization
// window.addEventListener(`keydown`, ({ key }) => (events[key] = eventsHover[key] = true));
// window.addEventListener(`keyup`, ({ key }) => delete eventsHover[key]);

// window.addEventListener(`mousedown`, () => (eventsHover.click = true));
// window.addEventListener(`mouseup`, () => delete eventsHover.click);

// window.addEventListener(`click`, () => (events.click = true));

window.addEventListener(`blur`, clearInput);

// prevent right click context menu
window.addEventListener(`contextmenu`, (e) => {
  e.preventDefault();
});
