import type { LevelDifficulty, LevelRecord } from '../types/game';

const PAR_TIME_BY_SIZE: Record<number, number> = {
  4: 30,
  5: 45,
  6: 70,
  7: 100,
  8: 150,
  9: 210,
};

const DIFFICULTY_THRESHOLDS: Array<{ label: LevelDifficulty; minStars: number }> = [
  { label: 'hard', minStars: 50 },
  { label: 'normal', minStars: 12 },
  { label: 'easy', minStars: 0 },
];

/**
 * 根据网格尺寸和用时计算星级
 * @param gridSize 网格边长 (4~9)
 * @param timeMs 实际用时（毫秒）
 * @returns 1~3 星
 */
export function calculateStars(gridSize: number, timeMs: number): number {
  const parSeconds = PAR_TIME_BY_SIZE[gridSize] ?? 100;
  const parMs = parSeconds * 1000;
  const timeSec = timeMs / 1000;

  if (timeSec <= parSeconds) return 3;
  if (timeSec <= parSeconds * 1.5) return 2;
  return 1;
}

export function getParTime(gridSize: number): number {
  return PAR_TIME_BY_SIZE[gridSize] ?? 100;
}

/**
 * 根据玩家总星数推荐随机试炼难度
 * @param totalStars 玩家当前累计总星数
 * @returns 推荐难度
 */
export function recommendDifficulty(totalStars: number): LevelDifficulty {
  for (const entry of DIFFICULTY_THRESHOLDS) {
    if (totalStars >= entry.minStars) return entry.label;
  }
  return 'easy';
}

/**
 * 从 levelRecords 中安全读取星级（兼容旧存档缺省字段）
 */
export function safeStars(record: LevelRecord | undefined): number {
  if (!record || !record.cleared) return 0;
  return record.stars ?? 0;
}

/**
 * 计算玩家全部已通关关卡的总星数（用于替代/校验 profile.totalStars）
 */
export function computeTotalStars(levelRecords: Record<string, LevelRecord>): number {
  let total = 0;
  for (const key of Object.keys(levelRecords)) {
    total += safeStars(levelRecords[key]);
  }
  return total;
}
