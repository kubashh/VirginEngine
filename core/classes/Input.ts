export class Input {
  static keysPressed = new Set(); // currently held
  static keysDown = new Set(); // newly pressed this frame
  static keysUp = new Set(); // newly pressed this frame

  // in moused 0 - left, 1 - middle, 2 - right
  static mouseButtonsClicked = new Set();
  static mouseButtonsDown = new Set();
  static mouseButtonsUp = new Set();

  static isKeyPressed(key: string): boolean {
    return this.keysPressed.has(key);
  }

  static isKeyDown(key: string): boolean {
    return this.keysDown.has(key);
  }

  static isKeyUp(key: string): boolean {
    return this.keysUp.has(key);
  }

  static isMouseClicked(button: number): boolean {
    return this.mouseButtonsClicked.has(button);
  }

  static isMouseDown(button: number): boolean {
    return this.mouseButtonsDown.has(button);
  }

  static isMouseUp(button: number): boolean {
    return this.mouseButtonsUp.has(button);
  }
}
