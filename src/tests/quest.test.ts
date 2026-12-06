import { expect, test } from 'vitest';
import { advance, initialState } from '../state/quest';
import type { GameState, QuestEvent } from '../state/types';

const run = (s: GameState, events: QuestEvent[]) => events.reduce(advance, s);
const done = (id: Extract<QuestEvent, { type: 'DIALOGUE_DONE' }>['id']): QuestEvent => ({ type: 'DIALOGUE_DONE', id });

function toReflection() {
  return run(initialState('gu'), [done('rabbit1'), done('deer'), done('monkey')]);
}

test('happy path ARRIVAL to COMPLETE', () => {
  let s = initialState();
  s = advance(s, done('rabbit1'));
  expect(s.quest).toBe('INVESTIGATE');
  s = advance(s, done('deer'));
  expect(s.quest).toBe('INVESTIGATE');
  s = advance(s, done('monkey'));
  expect(s.quest).toBe('REFLECTION');
  s = advance({ ...s, puzzle: { ...s.puzzle, solved: true } }, { type: 'PUZZLE_SOLVED' });
  expect(s.quest).toBe('PLAN');
  s = advance(s, done('well'));
  expect([s.quest, s.screen]).toEqual(['RESOLUTION', 'resolution']);
  s = advance(s, { type: 'PANELS_DONE' });
  expect([s.quest, s.screen]).toEqual(['COMPLETE', 'complete']);
  expect(s.rewards).toEqual({ badge: true, collectible: true });
});

test('out-of-order and repeated events are ignored', () => {
  const s = initialState();
  for (const e of [done('deer'), done('well'), { type: 'PUZZLE_SOLVED' }, { type: 'PANELS_DONE' }] as QuestEvent[])
    expect(advance(s, e)).toBe(s);
  const r = toReflection();
  expect(advance(r, { type: 'PUZZLE_SOLVED' })).toBe(r); // not solved yet
  expect(advance(r, done('rabbit1'))).toBe(r);
  const one = run(initialState(), [done('rabbit1'), done('deer')]);
  expect(advance(one, done('deer'))).toBe(one);
});

test('RESTART keeps locale and rewards, clears quest', () => {
  let s = toReflection();
  s = run({ ...s, puzzle: { ...s.puzzle, solved: true } }, [{ type: 'PUZZLE_SOLVED' }, done('well'), { type: 'PANELS_DONE' }]);
  const r = advance(s, { type: 'RESTART' });
  expect(r.locale).toBe('gu');
  expect(r.rewards).toEqual({ badge: true, collectible: true });
  expect(r.quest).toBe('ARRIVAL');
  expect(r.puzzle.solved).toBe(false);
  expect(r.talked).toEqual({ rabbit: false, deer: false, monkey: false });
});
