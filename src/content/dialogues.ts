import type { DialogueId } from '../state/types';

type Speaker = 'jugnu' | 'rabbit' | 'deer' | 'monkey';

/** Text keys are dlg.<id>.<n>. `lore` is the Story Lamp card unlocked when the dialogue ends. */
export const DIALOGUES: Record<DialogueId, { speaker: Speaker; lines: number; lore?: string }> = {
  hubIntro: { speaker: 'jugnu', lines: 3, lore: 'naimisha' },
  arrival: { speaker: 'jugnu', lines: 2, lore: 'panchatantra' },
  rabbit1: { speaker: 'rabbit', lines: 4, lore: 'hare' },
  deer: { speaker: 'deer', lines: 2, lore: 'deer' },
  monkey: { speaker: 'monkey', lines: 3, lore: 'monkey' },
  pondIntro: { speaker: 'jugnu', lines: 2, lore: 'pond' },
  pondDone: { speaker: 'rabbit', lines: 3, lore: 'lotus' },
  well: { speaker: 'rabbit', lines: 2, lore: 'banyan' },
};

export const LORE_IDS = ['naimisha', 'light', 'panchatantra', 'hare', 'deer', 'monkey', 'pond', 'lotus', 'banyan'] as const;
