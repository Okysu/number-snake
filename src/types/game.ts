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

export interface LevelSeed {
  seed: string;
  difficulty: LevelDifficulty;
  gridSize: number; // 5, 6, 7, or 8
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
}
