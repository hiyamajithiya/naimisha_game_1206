import { toggleFullscreen } from '../app/Fullscreen';
import { closeLore, closePuzzle, confirmPuzzle, nextLine, selectStone, shineLight, store } from '../state/store';

/** One shared input object. Keyboard and the React touch joystick both write here; scenes read it each frame. */
export const input = { joyX: 0, joyY: 0, interactPressed: false, lightPressed: false };
const keys = new Set<string>();

export function getMove() {
  let x = input.joyX + (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let y = input.joyY + (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  const len = Math.hypot(x, y);
  if (len > 1) {
    x /= len;
    y /= len;
  }
  return { x, y };
}

export function resetInput() {
  keys.clear();
  input.joyX = input.joyY = 0;
  input.interactPressed = input.lightPressed = false;
}

const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

function onKeyDown(e: KeyboardEvent) {
  if (e.code === 'KeyF' && !e.repeat && !(e.target instanceof HTMLInputElement) && !e.ctrlKey && !e.metaKey && !e.altKey) void toggleFullscreen();
  const s = store.get();
  if (s.screen !== 'hub' && s.screen !== 'forest') return;
  // Typing a name in the speech bubble: letters must not move the avatar or skip the line. Enter confirms.
  if (e.target instanceof HTMLInputElement) {
    if (e.code === 'Enter' && s.dialogue) nextLine();
    return;
  }
  const onButton = e.target instanceof HTMLButtonElement;
  const go = e.code === 'KeyE' || ((e.code === 'Enter' || e.code === 'Space') && !onButton);
  if (MOVE.includes(e.code) || e.code === 'Space') e.preventDefault();
  if (MOVE.includes(e.code)) keys.add(e.code);
  if (e.repeat) return;
  if (s.loreOpen) {
    if (e.code === 'Escape') closeLore();
  } else if (s.dialogue) {
    if (go) {
      e.preventDefault(); // the same key press must not also click a button on the next screen
      nextLine();
    }
  } else if (s.puzzle.open) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') selectStone(s.puzzle.selectedStone - 1);
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') selectStone(s.puzzle.selectedStone + 1);
    else if (e.code === 'KeyL') shineLight(true);
    else if (e.code === 'Escape') closePuzzle();
    else if (go) confirmPuzzle();
  } else if (e.code === 'KeyE') input.interactPressed = true;
  else if (e.code === 'KeyL') input.lightPressed = true;
}

const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
const onHide = () => resetInput();

export function attachKeyboard() {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onHide);
  window.addEventListener('pointercancel', onHide);
  document.addEventListener('visibilitychange', onHide);
  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onHide);
    window.removeEventListener('pointercancel', onHide);
    document.removeEventListener('visibilitychange', onHide);
    resetInput();
  };
}
