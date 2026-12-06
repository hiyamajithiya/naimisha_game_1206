import { expect, test } from 'vitest';
import { advance, initialState } from '../state/quest';
import type { GameState, QuestEvent } from '../state/types';

function complete(s: GameState): GameState {
  const events: QuestEvent[] = [
    { type: 'DIALOGUE_DONE', id: 'rabbit1' },
    { type: 'DIALOGUE_DONE', id: 'deer' },
    { type: 'DIALOGUE_DONE', id: 'monkey' },
  ];
  s = events.reduce(advance, s);
  s = advance({ ...s, puzzle: { ...s.puzzle, solved: true } }, { type: 'PUZZLE_SOLVED' });
  s = advance(s, { type: 'DIALOGUE_DONE', id: 'well' });
  return advance(s, { type: 'PANELS_DONE' });
}

test('completing twice gives one badge and one collectible', () => {
  const first = complete(initialState());
  expect(advance(first, { type: 'PANELS_DONE' })).toBe(first);
  const second = complete(advance(first, { type: 'RESTART' }));
  expect(second.rewards).toEqual({ badge: true, collectible: true });
  expect(Object.values(second.rewards).filter(Boolean)).toHaveLength(2);
});
