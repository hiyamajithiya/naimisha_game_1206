import { REFLECTION_CONFIG } from '../game/puzzles/reflection';
import type { GameState, Locale, QuestEvent } from './types';

export function initialState(locale: Locale = 'en'): GameState {
  return {
    locale,
    screen: 'welcome',
    avatar: 'boy',
    companion: 'jugnu',
    playerName: '',
    quest: 'ARRIVAL',
    talked: { rabbit: false, deer: false, monkey: false },
    puzzle: { open: false, lightUsed: false, selectedStone: REFLECTION_CONFIG.startStone, solved: false, attempts: 0, hints: 0 },
    dialogue: null,
    toast: null,
    rewards: { badge: false, collectible: false },
    hubIntroSeen: false,
    arrivalSeen: false,
    pondIntroSeen: false,
    canInteract: false,
    anchor: { x: 0.5, y: 0.6 },
    loreNew: null,
    loreOpen: null,
    loreFound: [],
    runId: 0,
  };
}

/** Pure quest transition. Any event that does not match the current state returns the same object. */
export function advance(s: GameState, e: QuestEvent): GameState {
  switch (e.type) {
    case 'RESTART':
      return {
        ...initialState(s.locale),
        screen: 'hub',
        avatar: s.avatar,
        companion: s.companion,
        playerName: s.playerName,
        rewards: s.rewards,
        hubIntroSeen: s.hubIntroSeen,
        loreFound: s.loreFound,
        runId: s.runId + 1,
      };
    case 'DIALOGUE_DONE':
      if (e.id === 'rabbit1' && s.quest === 'ARRIVAL')
        return { ...s, quest: 'INVESTIGATE', talked: { ...s.talked, rabbit: true } };
      if ((e.id === 'deer' || e.id === 'monkey') && s.quest === 'INVESTIGATE' && !s.talked[e.id]) {
        const talked = { ...s.talked, [e.id]: true };
        return { ...s, talked, quest: talked.deer && talked.monkey ? 'REFLECTION' : 'INVESTIGATE' };
      }
      if (e.id === 'well' && s.quest === 'PLAN') return { ...s, quest: 'RESOLUTION', screen: 'resolution' };
      return s;
    case 'PUZZLE_SOLVED':
      if (s.quest !== 'REFLECTION' || !s.puzzle.solved) return s;
      return { ...s, quest: 'PLAN', puzzle: { ...s.puzzle, open: false } };
    case 'PANELS_DONE':
      if (s.quest !== 'RESOLUTION') return s;
      return { ...s, quest: 'COMPLETE', screen: 'complete', rewards: { badge: true, collectible: true } };
  }
}
