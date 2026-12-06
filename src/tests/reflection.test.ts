import { expect, test } from 'vitest';
import { REFLECTION_CONFIG, confirmReflection } from '../game/puzzles/reflection';

test('reflection confirm', () => {
  expect(confirmReflection({ lightUsed: false, selectedStone: REFLECTION_CONFIG.markStone })).toBe('NEED_LIGHT');
  expect(confirmReflection({ lightUsed: true, selectedStone: 0 })).toBe('WRONG');
  expect(confirmReflection({ lightUsed: true, selectedStone: REFLECTION_CONFIG.markStone })).toBe('CORRECT');
});
