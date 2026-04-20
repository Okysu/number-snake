export interface Position {
  r: number;
  c: number;
}

export interface GridCell {
  r: number;
  c: number;
  isPreset: boolean;
  presetNumber: number | null;
  // Dynamic state during gameplay
  currentNumber: number | null; 
  isActive: boolean; // Part of current path
}

export type LevelDifficulty = 'easy' | 'normal' | 'hard';

export interface LevelProfileTuning {
  pathAttemptsDelta?: number;
  presetAttemptsDelta?: number;
  revealRatioShift?: [number, number];
  targetTurnDensityShift?: number;
  turnRevealRatioMultiplier?: number;
  minTurnAnchorGapShift?: number;
  regionWeightShift?: number;
  turnPriorityWeightMultiplier?: number;
  runPenaltyWeightMultiplier?: number;
  straightBandPenaltyWeightMultiplier?: number;
  solverPenaltyWeightMultiplier?: number;
  targetForcedRatioShift?: number;
  obviousSegmentThresholdShift?: number;
  targetGapOffset?: number;
}

export interface LevelProfile {
  id: string;
  packId: 'tutorial' | 'abyss' | 'void';
  levelIndex: number;
  difficulty: LevelDifficulty;
  size: number;
  intensity: number;
  label: string;
  tags: string[];
  tuning: LevelProfileTuning;
}

export interface LevelSeed {
  seed: string;
  difficulty: LevelDifficulty;
  gridSize: number; // 4 ~ 9
  profileId?: string;
  packId?: LevelProfile['packId'];
  levelIndex?: number;
  intensity?: number;
}

export interface GameState {
  grid: GridCell[][];
  path: Position[];
  presets: Position[]; // Easy lookup for preset locations
  gridSize: number;
  isWon: boolean;
  
  // Item states
  isFreezeActive: boolean;
  frozenPath: Position[] | null;
  xrayActiveUntil: number | null;
  hintCells: Position[] | null;
}

// Storage Types
export interface UserProfile {
  totalStars: number;
  totalTime: number;
  consecutiveLoginDays: number;
  lastLoginDate: string;
}

export interface LevelRecord {
  stars: number;
  bestTime: number;
  cleared: boolean;
  gridSize?: number;
}

export interface DailyRecord {
  cleared: boolean;
  time: number;
}

export interface ItemInventory {
  hint: number;
  xray: number;
  clear: number;
  freeze: number;
}

export interface Settings {
  sound: boolean;
  vibration: boolean;
  theme: 'dark' | 'light';
  customSize: number | null;
}
