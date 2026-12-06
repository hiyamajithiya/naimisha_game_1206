import { useSyncExternalStore } from 'react';
import { DIALOGUES } from '../content/dialogues';
import { REFLECTION_CONFIG, confirmReflection } from '../game/puzzles/reflection';
import { advance, initialState } from './quest';
import type { DialogueId, GameState, QuestEvent } from './types';

let state = initialState();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const store = {
  get: () => state,
  set(patch: Partial<GameState>) {
    state = { ...state, ...patch };
    emit();
  },
  dispatch(e: QuestEvent) {
    const next = advance(state, e);
    if (next !== state) {
      state = next;
      emit();
    }
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  },
};

export function useStore<T>(sel: (s: GameState) => T): T {
  return useSyncExternalStore(store.subscribe, () => sel(state));
}

let toastN = 0;
export const toast = (key: string) => store.set({ toast: { key, n: ++toastN } });

export function findLore(id: string) {
  if (state.loreFound.includes(id)) return;
  store.set({ loreFound: [...state.loreFound, id], loreNew: id });
}
export const openLore = (id: string) => store.set({ loreOpen: id, loreNew: state.loreNew === id ? null : state.loreNew });
export const closeLore = () => store.set({ loreOpen: null });

/** Where the current speaker is on screen (0..1 of the view), so the speech bubble can sit beside them. */
export function setAnchor(x: number, y: number) {
  const a = state.anchor;
  if (Math.abs(a.x - x) > 0.004 || Math.abs(a.y - y) > 0.004) store.set({ anchor: { x, y } });
}

export function startDialogue(id: DialogueId) {
  if (!state.dialogue) store.set({ dialogue: { id, line: 0 } });
}

export function nextLine() {
  const d = state.dialogue;
  if (!d) return;
  if (d.line + 1 < DIALOGUES[d.id].lines) return store.set({ dialogue: { ...d, line: d.line + 1 } });
  store.set({ dialogue: null });
  store.dispatch({ type: 'DIALOGUE_DONE', id: d.id });
  const lore = DIALOGUES[d.id].lore;
  if (lore) findLore(lore);
}

/** The optional player name: kept short, with markup characters removed. Session only, never stored. */
export const setName = (v: string) => store.set({ playerName: v.replace(/[<>{}]/g, '').trimStart().slice(0, 14) });

export function startGame() {
  const first = !state.hubIntroSeen;
  store.set({ screen: 'hub', hubIntroSeen: true });
  if (first) startDialogue('hubIntro');
}

export function enterForest() {
  if (state.quest === 'COMPLETE') store.dispatch({ type: 'RESTART' });
  const first = !state.arrivalSeen;
  store.set({ screen: 'forest', arrivalSeen: true });
  if (first) startDialogue('arrival');
}

export const restart = () => store.dispatch({ type: 'RESTART' });
/** Settings > Restart: back to the first page with the language choice; only the language is kept. */
export const restartAll = () => store.set({ ...initialState(state.locale), runId: state.runId + 1 });
export const returnHub = () => store.set({ screen: 'hub' });
export function playAgain() {
  restart();
  enterForest();
}

/** Jugnu's Light of Discovery: wakes a hidden lamp nearby, or reveals the lotus mark at the pond. */
export function shineLight(atPond: boolean, lamp?: string) {
  findLore('light');
  if (lamp) {
    findLore(lamp);
    return toast(`lore.${lamp}.title`);
  }
  if (atPond && state.quest === 'REFLECTION') {
    store.set({ puzzle: { ...state.puzzle, lightUsed: true } });
    toast('puzzle.lightRevealed');
  } else toast('ui.nothingHere');
}

export const openPuzzle = () => {
  if (state.quest === 'REFLECTION' && !state.puzzle.solved) store.set({ puzzle: { ...state.puzzle, open: true } });
};
export const closePuzzle = () => store.set({ puzzle: { ...state.puzzle, open: false } });

export function selectStone(i: number) {
  if (!state.puzzle.open) return;
  const selectedStone = Math.max(0, Math.min(REFLECTION_CONFIG.stones - 1, i));
  store.set({ puzzle: { ...state.puzzle, selectedStone } });
}

export function confirmPuzzle() {
  if (!state.puzzle.open) return;
  const result = confirmReflection(state.puzzle);
  if (result === 'NEED_LIGHT') return toast('puzzle.needLight');
  if (result === 'WRONG') {
    store.set({ puzzle: { ...state.puzzle, attempts: state.puzzle.attempts + 1 } });
    return toast('puzzle.wrong');
  }
  store.set({ puzzle: { ...state.puzzle, solved: true } });
  store.dispatch({ type: 'PUZZLE_SOLVED' });
  toast('puzzle.correct');
  startDialogue('pondDone');
}

export function hint() {
  if (state.puzzle.open) {
    toast(state.puzzle.hints % 2 === 0 ? 'hint.puzzle1' : 'hint.puzzle2');
    store.set({ puzzle: { ...state.puzzle, hints: state.puzzle.hints + 1 } });
  } else if (state.screen === 'hub') toast('obj.hub');
  else toast(state.quest === 'COMPLETE' ? 'obj.complete' : `hint.${state.quest.toLowerCase()}`);
}
