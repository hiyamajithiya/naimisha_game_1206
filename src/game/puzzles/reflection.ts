export const REFLECTION_CONFIG = { stones: 5, startStone: 0, markStone: 3 } as const;
export type ConfirmResult = 'NEED_LIGHT' | 'WRONG' | 'CORRECT';

export function confirmReflection(
  p: { lightUsed: boolean; selectedStone: number },
  cfg: { markStone: number } = REFLECTION_CONFIG,
): ConfirmResult {
  if (!p.lightUsed) return 'NEED_LIGHT';
  return p.selectedStone === cfg.markStone ? 'CORRECT' : 'WRONG';
}
