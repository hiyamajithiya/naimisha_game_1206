export type Locale = 'en' | 'hi' | 'gu';
export type Screen = 'welcome' | 'hub' | 'forest' | 'resolution' | 'complete';
export type QuestState = 'ARRIVAL' | 'INVESTIGATE' | 'REFLECTION' | 'PLAN' | 'RESOLUTION' | 'COMPLETE';
export type DialogueId = 'hubIntro' | 'arrival' | 'rabbit1' | 'deer' | 'monkey' | 'pondIntro' | 'pondDone' | 'well';

export interface GameState {
  locale: Locale;
  screen: Screen;
  quest: QuestState;
  talked: { rabbit: boolean; deer: boolean; monkey: boolean };
  puzzle: { open: boolean; lightUsed: boolean; selectedStone: number; solved: boolean; attempts: number; hints: number };
  dialogue: { id: DialogueId; line: number } | null;
  toast: { key: string; n: number } | null;
  rewards: { badge: boolean; collectible: boolean };
  hubIntroSeen: boolean;
  arrivalSeen: boolean;
  pondIntroSeen: boolean;
  canInteract: boolean;
  /** Story Lamp (lore) cards: newest unread id, currently open id, all ids found this visit. */
  loreNew: string | null;
  loreOpen: string | null;
  loreFound: string[];
  /** Bumped on restart so the Phaser game is rebuilt from a clean scene. */
  runId: number;
}

export type QuestEvent =
  | { type: 'DIALOGUE_DONE'; id: DialogueId }
  | { type: 'PUZZLE_SOLVED' }
  | { type: 'PANELS_DONE' }
  | { type: 'RESTART' };
