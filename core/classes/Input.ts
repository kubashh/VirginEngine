import { type Vector2 } from "../values/consts";

export class Input {
  static keysPressed: Set<string> = new Set(); // currently held
  static keysDown: Set<string> = new Set(); // newly pressed this frame
  static keysUp: Set<string> = new Set(); // newly pressed this frame

  // in moused 0 - left, 1 - middle, 2 - right
  static mouseButtonsPressed: Set<number> = new Set();
  static mouseButtonsDown: Set<number> = new Set();
  static mouseButtonsUp: Set<number> = new Set();

  public static mousePosition: Vector2 = { x: 0, y: 0 };

  public static isKeyPressed(key: string): boolean {
    return this.keysPressed.has(key);
  }

  public static isKeyDown(key: string): boolean {
    return this.keysDown.has(key);
  }

  public static isKeyUp(key: string): boolean {
    return this.keysUp.has(key);
  }

  public static isMousePressed(button: number): boolean {
    return this.mouseButtonsPressed.has(button);
  }

  public static isMouseDown(button: number): boolean {
    return this.mouseButtonsDown.has(button);
  }

  public static isMouseUp(button: number): boolean {
    return this.mouseButtonsUp.has(button);
  }
}

// events
// all keysPressed and mouseButtonsPressed will be cleared after every update

window.addEventListener(`keydown`, (event: KeyboardEvent) => {
  if (event.ctrlKey && event.key === `s`) event.preventDefault();
  Input.keysPressed.add(event.key);
  Input.keysDown.add(event.key);
});
window.addEventListener(`keyup`, (event: KeyboardEvent) => {
  Input.keysPressed.delete(event.key);
  Input.keysUp.add(event.key);
});

window.addEventListener(`mousedown`, (event: MouseEvent) => {
  Input.mouseButtonsPressed.add(event.button);
  Input.mouseButtonsDown.add(event.button);
});
window.addEventListener(`mouseup`, (event: MouseEvent) => {
  Input.mouseButtonsPressed.delete(event.button);
  Input.mouseButtonsUp.add(event.button);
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

// prevent right click context menu
window.addEventListener(`contextmenu`, (e) => {
  e.preventDefault();
});
