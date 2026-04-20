import { resolvePackLevelProfile } from '../config/levelProfiles';
import type { GridCell, Position, LevelDifficulty, LevelProfile, LevelSeed } from '../types/game';

const SEED_PREFIX = 'ns1';

const DIFFICULTY_TO_CODE: Record<LevelDifficulty, string> = {
  easy: 'e',
  normal: 'n',
  hard: 'h',
};

const CODE_TO_DIFFICULTY: Record<string, LevelDifficulty> = {
  e: 'easy',
  n: 'normal',
  h: 'hard',
};

const DIFFICULTY_SIZE_RANGE: Record<LevelDifficulty, [number, number]> = {
  easy: [5, 6],
  normal: [6, 7],
  hard: [7, 8],
};

const REVEAL_RATIO_RANGE: Record<LevelDifficulty, [number, number]> = {
  easy: [0.82, 0.88],
  normal: [0.66, 0.74],
  hard: [0.5, 0.58],
};

interface DifficultyStyle {
  pathAttempts: number;
  presetAttempts: number;
  targetTurnDensity: number;
  turnRevealRatio: number;
  minTurnAnchorGap: number;
  regionWeight: number;
  turnPriorityWeight: number;
  runPenaltyWeight: number;
  straightBandPenaltyWeight: number;
  solverPenaltyWeight: number;
  targetForcedRatio: number;
  obviousSegmentThreshold: number;
}

const DIFFICULTY_STYLES: Record<LevelDifficulty, DifficultyStyle> = {
  easy: {
    pathAttempts: 6,
    presetAttempts: 6,
    targetTurnDensity: 0.5,
    turnRevealRatio: 0.26,
    minTurnAnchorGap: 2,
    regionWeight: 9,
    turnPriorityWeight: 2.6,
    runPenaltyWeight: 7,
    straightBandPenaltyWeight: 12,
    solverPenaltyWeight: 18,
    targetForcedRatio: 0.62,
    obviousSegmentThreshold: 0.75,
  },
  normal: {
    pathAttempts: 7,
    presetAttempts: 7,
    targetTurnDensity: 0.62,
    turnRevealRatio: 0.2,
    minTurnAnchorGap: 3,
    regionWeight: 10,
    turnPriorityWeight: 2.1,
    runPenaltyWeight: 9,
    straightBandPenaltyWeight: 18,
    solverPenaltyWeight: 28,
    targetForcedRatio: 0.48,
    obviousSegmentThreshold: 0.68,
  },
  hard: {
    pathAttempts: 8,
    presetAttempts: 8,
    targetTurnDensity: 0.72,
    turnRevealRatio: 0.14,
    minTurnAnchorGap: 4,
    regionWeight: 11,
    turnPriorityWeight: 1.6,
    runPenaltyWeight: 11,
    straightBandPenaltyWeight: 26,
    solverPenaltyWeight: 40,
    targetForcedRatio: 0.34,
    obviousSegmentThreshold: 0.58,
  },
};

interface LayoutMetrics {
  score: number;
  consecutivePenalty: number;
  straightBandPenalty: number;
  regionalCoverageScore: number;
  pathSpreadScore: number;
  spatialSpreadScore: number;
  difficultyScore: number;
  turnAnchorScore: number;
  quickSolveScore: number;
  forcedRatio: number;
  obviousSegments: number;
}

interface PresetLayoutCandidate {
  presetIndices: Set<number>;
  metrics: LayoutMetrics;
}

interface PathCandidate {
  path: Position[];
  score: number;
}

interface QuickSolveMetrics {
  forcedRatio: number;
  obviousSegments: number;
  score: number;
}

// 8方向偏移量
const DIRS: [number, number][] = [
  [-1, 0], [1, 0], [0, -1], [0, 1],
  [-1, -1], [-1, 1], [1, -1], [1, 1]
];

// 基于种子的伪随机数生成器 (Mulberry32)
export function createPRNG(seedStr: string): () => number {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(31, h) + seedStr.charCodeAt(i) | 0;
  }
  let a = h;
  return function (): number {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function getDifficultyStyle(difficulty: LevelDifficulty): DifficultyStyle {
  return DIFFICULTY_STYLES[difficulty];
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getProfileStyle(difficulty: LevelDifficulty, profile?: LevelProfile | null): DifficultyStyle {
  const baseStyle = getDifficultyStyle(difficulty);
  if (!profile) return baseStyle;

  const { tuning } = profile;

  return {
    pathAttempts: Math.max(1, baseStyle.pathAttempts + (tuning.pathAttemptsDelta ?? 0)),
    presetAttempts: Math.max(1, baseStyle.presetAttempts + (tuning.presetAttemptsDelta ?? 0)),
    targetTurnDensity: clampNumber(baseStyle.targetTurnDensity + (tuning.targetTurnDensityShift ?? 0), 0.2, 0.94),
    turnRevealRatio: clampNumber(baseStyle.turnRevealRatio * (tuning.turnRevealRatioMultiplier ?? 1), 0.05, 0.45),
    minTurnAnchorGap: Math.max(1, baseStyle.minTurnAnchorGap + (tuning.minTurnAnchorGapShift ?? 0)),
    regionWeight: Math.max(1, baseStyle.regionWeight + (tuning.regionWeightShift ?? 0)),
    turnPriorityWeight: Math.max(0.4, baseStyle.turnPriorityWeight * (tuning.turnPriorityWeightMultiplier ?? 1)),
    runPenaltyWeight: Math.max(1, baseStyle.runPenaltyWeight * (tuning.runPenaltyWeightMultiplier ?? 1)),
    straightBandPenaltyWeight: Math.max(1, baseStyle.straightBandPenaltyWeight * (tuning.straightBandPenaltyWeightMultiplier ?? 1)),
    solverPenaltyWeight: Math.max(1, baseStyle.solverPenaltyWeight * (tuning.solverPenaltyWeightMultiplier ?? 1)),
    targetForcedRatio: clampNumber(baseStyle.targetForcedRatio + (tuning.targetForcedRatioShift ?? 0), 0.1, 0.9),
    obviousSegmentThreshold: clampNumber(baseStyle.obviousSegmentThreshold + (tuning.obviousSegmentThresholdShift ?? 0), 0.2, 0.95),
  };
}

function getRevealRatioRange(difficulty: LevelDifficulty, profile?: LevelProfile | null): [number, number] {
  const [baseMin, baseMax] = REVEAL_RATIO_RANGE[difficulty];
  if (!profile) return [baseMin, baseMax];

  const [minShift = 0, maxShift = 0] = profile.tuning.revealRatioShift ?? [0, 0];
  const minRatio = clampNumber(baseMin + minShift, 0.18, 0.96);
  const maxRatio = clampNumber(baseMax + maxShift, minRatio, 0.98);
  return [minRatio, maxRatio];
}

function inferPackSeed(seedStr: string): { difficulty: LevelDifficulty; size: number } | null {
  const profile = resolvePackLevelProfile(seedStr);
  if (profile) {
    return {
      difficulty: profile.difficulty,
      size: profile.size,
    };
  }

  const match = seedStr.match(/^(tutorial|abyss|void)-(\d+)$/);
  if (!match || !match[1] || !match[2]) return null;

  const pack = match[1];
  const idx = parseInt(match[2], 10);
  if (Number.isNaN(idx)) return null;

  if (pack === 'tutorial') {
    if (idx <= 3) return { difficulty: 'easy', size: 4 };
    if (idx <= 7) return { difficulty: 'easy', size: 5 };
    return { difficulty: 'easy', size: 6 };
  }

  if (pack === 'abyss') {
    if (idx <= 3) return { difficulty: 'normal', size: 5 };
    if (idx <= 6) return { difficulty: 'normal', size: 6 };
    if (idx <= 9) return { difficulty: 'normal', size: 7 };
    return { difficulty: 'normal', size: 8 };
  }

  if (idx <= 3) return { difficulty: 'hard', size: 6 };
  if (idx <= 7) return { difficulty: 'hard', size: 7 };
  if (idx <= 11) return { difficulty: 'hard', size: 8 };
  return { difficulty: 'hard', size: 9 };
}

export function getRandomSizeForDifficulty(seedBasis: string, difficulty: LevelDifficulty, sizeOverride?: number | null): number {
  if (sizeOverride) return sizeOverride;
  const [minSize, maxSize] = DIFFICULTY_SIZE_RANGE[difficulty];
  const random = createPRNG(`${seedBasis}:size:${difficulty}`);
  return Math.floor(random() * (maxSize - minSize + 1)) + minSize;
}

export function encodeLevelSeed(difficulty: LevelDifficulty, size: number, payload: string): string {
  const difficultyCode = DIFFICULTY_TO_CODE[difficulty];
  const safePayload = payload.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'seed';
  return `${SEED_PREFIX}-${difficultyCode}${size.toString(36)}-${safePayload}`;
}

export function decodeLevelSeed(seedStr: string): LevelSeed | null {
  const encodedMatch = seedStr.match(/^ns1-([enh])([0-9a-z])-([a-zA-Z0-9_-]+)$/);
  if (encodedMatch && encodedMatch[1] && encodedMatch[2] && encodedMatch[3]) {
    const difficulty = CODE_TO_DIFFICULTY[encodedMatch[1]];
    const gridSize = parseInt(encodedMatch[2], 36);
    if (!difficulty || Number.isNaN(gridSize)) return null;
    return {
      seed: seedStr,
      difficulty,
      gridSize,
    };
  }

  const pack = inferPackSeed(seedStr);
  if (pack) {
    const profile = resolvePackLevelProfile(seedStr);
    return {
      seed: seedStr,
      difficulty: pack.difficulty,
      gridSize: pack.size,
      profileId: profile?.id,
      packId: profile?.packId,
      levelIndex: profile?.levelIndex,
      intensity: profile?.intensity,
    };
  }

  return null;
}

function getLogicDifficulty(seedStr: string, fallbackDifficulty: LevelDifficulty): LevelDifficulty {
  return decodeLevelSeed(seedStr)?.difficulty ?? fallbackDifficulty;
}

function chooseTargetRevealCount(totalCells: number, difficulty: LevelDifficulty, random: () => number, profile?: LevelProfile | null): number {
  const [minRatio, maxRatio] = getRevealRatioRange(difficulty, profile);
  const ratio = minRatio + random() * (maxRatio - minRatio);
  return Math.max(2, Math.min(totalCells, Math.round(totalCells * ratio)));
}

function chebyshevDistance(a: Position, b: Position): number {
  return Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c));
}

function manhattanDistance(a: Position, b: Position): number {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}

function toKey(pos: Position): string {
  return `${pos.r},${pos.c}`;
}

function getDirection(from: Position, to: Position): string {
  return `${to.r - from.r},${to.c - from.c}`;
}

function getRegionKey(pos: Position, size: number): string {
  const regionDivisions = size >= 8 ? 3 : 2;
  const regionSize = Math.ceil(size / regionDivisions);
  const regionRow = Math.min(regionDivisions - 1, Math.floor(pos.r / regionSize));
  const regionCol = Math.min(regionDivisions - 1, Math.floor(pos.c / regionSize));
  return `${regionRow}:${regionCol}`;
}

function getPathSmoothness(path: Position[]): number {
  if (path.length < 3) return 0;
  let turns = 0;
  for (let i = 2; i < path.length; i++) {
    const prev = path[i - 2];
    const current = path[i - 1];
    const next = path[i];
    if (!prev || !current || !next) continue;
    const vectorA = { r: current.r - prev.r, c: current.c - prev.c };
    const vectorB = { r: next.r - current.r, c: next.c - current.c };
    if (vectorA.r !== vectorB.r || vectorA.c !== vectorB.c) {
      turns++;
    }
  }
  return turns / Math.max(1, path.length - 2);
}

function scorePathCandidate(path: Position[], size: number, difficulty: LevelDifficulty, profile?: LevelProfile | null): number {
  if (path.length !== size * size) return Number.NEGATIVE_INFINITY;

  const style = getProfileStyle(difficulty, profile);
  const regions = new Set<string>();
  let totalStepDistance = 0;
  let diagonalMoves = 0;

  for (let i = 0; i < path.length; i++) {
    const point = path[i];
    if (!point) continue;
    regions.add(getRegionKey(point, size));
    if (i > 0) {
      const previous = path[i - 1];
      if (!previous) continue;
      totalStepDistance += manhattanDistance(point, previous);
      if (point.r !== previous.r && point.c !== previous.c) diagonalMoves++;
    }
  }

  const turnDensity = getPathSmoothness(path);
  const regionalScore = regions.size * 8;
  const distanceScore = totalStepDistance / Math.max(1, path.length - 1);
  const diagonalRatio = diagonalMoves / Math.max(1, path.length - 1);
  const turnDensityFit = 24 - Math.abs(turnDensity - style.targetTurnDensity) * 40;

  return regionalScore + distanceScore * 10 + turnDensityFit + diagonalRatio * 5;
}

function clonePath(path: Position[]): Position[] {
  return path.map(pos => ({ r: pos.r, c: pos.c }));
}

function buildPathCandidate(size: number, random: () => number): Position[] {
  const totalCells = size * size;
  const visited: boolean[][] = [];
  for (let i = 0; i < size; i++) {
    visited.push(new Array<boolean>(size).fill(false));
  }
  const path: Position[] = [];

  const isValid = (r: number, c: number): boolean =>
    r >= 0 && r < size && c >= 0 && c < size && !visited[r]![c];

  const getDegree = (r: number, c: number): number => {
    let count = 0;
    for (const dir of DIRS) {
      if (isValid(r + dir[0], c + dir[1])) count++;
    }
    return count;
  };

  const dfs = (r: number, c: number): boolean => {
    visited[r]![c] = true;
    path.push({ r, c });

    if (path.length === totalCells) return true;

    const neighbors: { r: number; c: number; degree: number; centerBias: number }[] = [];
    for (const dir of DIRS) {
      const nr = r + dir[0];
      const nc = c + dir[1];
      if (isValid(nr, nc)) {
        const centerBias = Math.abs(nr - (size - 1) / 2) + Math.abs(nc - (size - 1) / 2);
        neighbors.push({ r: nr, c: nc, degree: getDegree(nr, nc), centerBias });
      }
    }

    neighbors.sort((a, b) => {
      if (a.degree !== b.degree) return a.degree - b.degree;
      if (a.centerBias !== b.centerBias) return b.centerBias - a.centerBias;
      return random() - 0.5;
    });

    for (const n of neighbors) {
      if (dfs(n.r, n.c)) return true;
    }

    visited[r]![c] = false;
    path.pop();
    return false;
  };

  dfs(Math.floor(random() * size), Math.floor(random() * size));
  return path;
}

function generateBestPath(seedStr: string, size: number, difficulty: LevelDifficulty, profile?: LevelProfile | null): Position[] {
  const style = getProfileStyle(difficulty, profile);
  const candidates: PathCandidate[] = [];
  let longestPath: Position[] = [];

  for (let attempt = 0; attempt < style.pathAttempts + 24; attempt++) {
    const candidateRandom = createPRNG(`${seedStr}:path:${size}:${difficulty}:attempt:${attempt}`);
    const path = buildPathCandidate(size, candidateRandom);
    if (path.length > longestPath.length) {
      longestPath = clonePath(path);
    }
    candidates.push({
      path,
      score: scorePathCandidate(path, size, difficulty, profile),
    });
  }

  const completeCandidates = candidates
    .filter(candidate => candidate.path.length === size * size)
    .sort((a, b) => b.score - a.score);

  if (completeCandidates[0]?.path) {
    return clonePath(completeCandidates[0].path);
  }

  return longestPath;
}

function getTurnImportance(path: Position[], size: number, random: () => number): Map<number, number> {
  const importance = new Map<number, number>();

  for (let i = 1; i < path.length - 1; i++) {
    const prev = path[i - 1];
    const current = path[i];
    const next = path[i + 1];
    if (!prev || !current || !next) continue;

    const incoming = getDirection(prev, current);
    const outgoing = getDirection(current, next);
    if (incoming === outgoing) continue;

    let backwardSpan = 1;
    for (let cursor = i - 1; cursor > 0; cursor--) {
      const from = path[cursor - 1];
      const to = path[cursor];
      if (!from || !to || getDirection(from, to) !== incoming) break;
      backwardSpan++;
    }

    let forwardSpan = 1;
    for (let cursor = i + 1; cursor < path.length - 1; cursor++) {
      const from = path[cursor];
      const to = path[cursor + 1];
      if (!from || !to || getDirection(from, to) !== outgoing) break;
      forwardSpan++;
    }

    const regionShift = getRegionKey(prev, size) !== getRegionKey(next, size) ? 4 : 0;
    importance.set(i, 8 + backwardSpan + forwardSpan + regionShift + random());
  }

  return importance;
}

function getConsecutiveRuns(indices: number[]): number[] {
  if (indices.length === 0) return [];
  const runs: number[] = [];
  let currentRun = 1;

  for (let i = 1; i < indices.length; i++) {
    const current = indices[i];
    const previous = indices[i - 1];
    if (current !== undefined && previous !== undefined && current === previous + 1) {
      currentRun++;
    } else {
      runs.push(currentRun);
      currentRun = 1;
    }
  }

  runs.push(currentRun);
  return runs;
}

function getConsecutiveRunSpans(indices: number[]): Array<{ start: number; length: number }> {
  if (indices.length === 0) return [];

  const spans: Array<{ start: number; length: number }> = [];
  let start = indices[0] ?? 0;
  let currentLength = 1;

  for (let i = 1; i < indices.length; i++) {
    const current = indices[i];
    const previous = indices[i - 1];
    if (current !== undefined && previous !== undefined && current === previous + 1) {
      currentLength++;
    } else {
      spans.push({ start, length: currentLength });
      start = current ?? start;
      currentLength = 1;
    }
  }

  spans.push({ start, length: currentLength });
  return spans;
}

function getDifficultyTargetGap(difficulty: LevelDifficulty, totalCells: number, profile?: LevelProfile | null): number {
  const baseGap = difficulty === 'easy'
    ? Math.max(2, Math.floor(totalCells / 12))
    : difficulty === 'normal'
      ? Math.max(3, Math.floor(totalCells / 10))
      : Math.max(4, Math.floor(totalCells / 8));

  return Math.max(2, baseGap + (profile?.tuning.targetGapOffset ?? 0));
}

function getCandidateStraightBandPenalty(candidate: number, selectedSet: Set<number>, path: Position[]): number {
  let penalty = 0;

  const addStraightPenalty = (a: number, b: number, c: number) => {
    const first = path[a];
    const second = path[b];
    const third = path[c];
    if (!first || !second || !third) return;
    if (getDirection(first, second) === getDirection(second, third)) {
      penalty += 3;
    } else {
      penalty += 1;
    }
  };

  if (selectedSet.has(candidate - 1)) penalty += 2.5;
  if (selectedSet.has(candidate + 1)) penalty += 2.5;
  if (selectedSet.has(candidate - 1) && selectedSet.has(candidate - 2)) addStraightPenalty(candidate - 2, candidate - 1, candidate);
  if (selectedSet.has(candidate + 1) && selectedSet.has(candidate + 2)) addStraightPenalty(candidate, candidate + 1, candidate + 2);
  if (selectedSet.has(candidate - 1) && selectedSet.has(candidate + 1)) addStraightPenalty(candidate - 1, candidate, candidate + 1);

  return penalty;
}

function scoreCandidate(
  candidate: number,
  selected: number[],
  path: Position[],
  random: () => number,
  difficulty: LevelDifficulty,
  turnImportance: Map<number, number>,
  profile?: LevelProfile | null,
): number {
  if (selected.length === 0) return random();

  const style = getProfileStyle(difficulty, profile);
  const selectedSet = new Set<number>(selected);
  const point = path[candidate];
  if (!point) return Number.NEGATIVE_INFINITY;

  let minIndexGap = Number.POSITIVE_INFINITY;
  let minSpatialGap = Number.POSITIVE_INFINITY;
  let adjacentIndexPenalty = 0;
  let tightClusterPenalty = 0;

  for (const chosen of selected) {
    const chosenPoint = path[chosen];
    if (!chosenPoint) continue;

    const indexGap = Math.abs(candidate - chosen);
    const spatialGap = chebyshevDistance(point, chosenPoint);

    minIndexGap = Math.min(minIndexGap, indexGap);
    minSpatialGap = Math.min(minSpatialGap, spatialGap);

    if (indexGap <= 1) adjacentIndexPenalty += style.runPenaltyWeight;
    else if (indexGap === 2) adjacentIndexPenalty += style.runPenaltyWeight * 0.55;

    if (spatialGap <= 1) tightClusterPenalty += 2.8;
    else if (spatialGap === 2) tightClusterPenalty += 0.95;
  }

  const boundedIndexGap = Math.min(minIndexGap, 7);
  const boundedSpatialGap = Math.min(minSpatialGap, 4);
  const turnBonus = (turnImportance.get(candidate) ?? 0) * style.turnPriorityWeight;
  const straightBandPenalty = getCandidateStraightBandPenalty(candidate, selectedSet, path) * style.straightBandPenaltyWeight;

  return boundedIndexGap * 3.5
    + boundedSpatialGap * 4.5
    + turnBonus
    - adjacentIndexPenalty
    - tightClusterPenalty
    - straightBandPenalty
    + random() * 0.35;
}

function getStraightBandPenalty(path: Position[], sorted: number[], difficulty: LevelDifficulty, profile?: LevelProfile | null): number {
  const style = getProfileStyle(difficulty, profile);
  const spans = getConsecutiveRunSpans(sorted);
  let penalty = 0;

  for (const span of spans) {
    if (span.length <= 1) continue;

    let straight = true;
    let referenceDirection = '';
    for (let offset = 0; offset < span.length - 1; offset++) {
      const from = path[span.start + offset];
      const to = path[span.start + offset + 1];
      if (!from || !to) continue;
      const direction = getDirection(from, to);
      if (!referenceDirection) {
        referenceDirection = direction;
      } else if (referenceDirection !== direction) {
        straight = false;
        break;
      }
    }

    if (straight) {
      penalty += span.length * span.length * style.straightBandPenaltyWeight;
    } else {
      penalty += span.length * span.length * (style.runPenaltyWeight * 0.45);
    }
  }

  return penalty;
}

function simulateQuickSolve(path: Position[], presetIndices: Set<number>, size: number, difficulty: LevelDifficulty, profile?: LevelProfile | null): QuickSolveMetrics {
  const style = getProfileStyle(difficulty, profile);
  const sorted = Array.from(presetIndices.values()).sort((a, b) => a - b);
  const presetCells = new Set<string>();

  for (const index of sorted) {
    const point = path[index];
    if (point) presetCells.add(toKey(point));
  }

  let forcedSteps = 0;
  let totalSteps = 0;
  let obviousSegments = 0;

  for (let i = 0; i < sorted.length - 1; i++) {
    const startIndex = sorted[i];
    const endIndex = sorted[i + 1];
    if (startIndex === undefined || endIndex === undefined || endIndex <= startIndex) continue;

    const target = path[endIndex];
    if (!target) continue;
    const targetKey = toKey(target);

    const visitedWithinSegment = new Set<string>();
    const startPoint = path[startIndex];
    if (startPoint) visitedWithinSegment.add(toKey(startPoint));

    let segmentForced = 0;
    let segmentSteps = 0;

    for (let stepIndex = startIndex; stepIndex < endIndex; stepIndex++) {
      const current = path[stepIndex];
      const next = path[stepIndex + 1];
      if (!current || !next) continue;

      const remainingMoves = endIndex - stepIndex;
      let viableMoves = 0;

      for (const dir of DIRS) {
        const candidate: Position = { r: current.r + dir[0], c: current.c + dir[1] };
        if (candidate.r < 0 || candidate.r >= size || candidate.c < 0 || candidate.c >= size) continue;

        const candidateKey = toKey(candidate);
        if (visitedWithinSegment.has(candidateKey)) continue;
        if (presetCells.has(candidateKey) && candidateKey !== targetKey) continue;
        if (candidateKey === targetKey && remainingMoves !== 1) continue;
        if (candidateKey !== targetKey && chebyshevDistance(candidate, target) > remainingMoves - 1) continue;
        viableMoves++;
      }

      if (viableMoves <= 1) {
        forcedSteps++;
        segmentForced++;
      }

      totalSteps++;
      segmentSteps++;
      visitedWithinSegment.add(toKey(next));
    }

    if (segmentSteps > 0 && segmentForced / segmentSteps >= style.obviousSegmentThreshold) {
      obviousSegments++;
    }
  }

  const forcedRatio = totalSteps > 0 ? forcedSteps / totalSteps : 0;
  const score =
    -Math.max(0, forcedRatio - style.targetForcedRatio) * style.solverPenaltyWeight * 100
    -obviousSegments * style.solverPenaltyWeight * 7;

  return { forcedRatio, obviousSegments, score };
}

function analyzePresetLayout(
  path: Position[],
  presetIndices: Set<number>,
  size: number,
  difficulty: LevelDifficulty,
  turnImportance: Map<number, number>,
  profile?: LevelProfile | null,
): LayoutMetrics {
  const sorted = Array.from(presetIndices.values()).sort((a, b) => a - b);
  const regions = new Map<string, number>();
  const style = getProfileStyle(difficulty, profile);

  let totalPathGap = 0;
  let totalSpatialGap = 0;
  let pairCount = 0;

  for (let i = 0; i < sorted.length; i++) {
    const currentIndex = sorted[i];
    if (currentIndex === undefined) continue;
    const point = path[currentIndex];
    if (!point) continue;
    const regionKey = getRegionKey(point, size);
    regions.set(regionKey, (regions.get(regionKey) ?? 0) + 1);

    if (i > 0) {
      const previousIndex = sorted[i - 1];
      if (previousIndex === undefined) continue;
      const previousPoint = path[previousIndex];
      if (!previousPoint) continue;
      totalPathGap += currentIndex - previousIndex;
      totalSpatialGap += chebyshevDistance(point, previousPoint);
      pairCount++;
    }
  }

  const runs = getConsecutiveRuns(sorted);
  const consecutivePenalty = runs.reduce((sum, runLength) => {
    if (runLength <= 1) return sum;
    return sum + runLength * runLength * style.runPenaltyWeight;
  }, 0);

  const straightBandPenalty = getStraightBandPenalty(path, sorted, difficulty, profile);
  const regionCounts = Array.from(regions.values());
  const averageRegionCount = regionCounts.length > 0
    ? regionCounts.reduce((sum, count) => sum + count, 0) / regionCounts.length
    : 0;
  const regionVariance = regionCounts.reduce((sum, count) => sum + Math.pow(count - averageRegionCount, 2), 0);
  const regionalCoverageScore = regions.size * (style.regionWeight * 2.5) - regionVariance * (style.regionWeight * 0.5);

  const averagePathGap = pairCount > 0 ? totalPathGap / pairCount : 0;
  const averageSpatialGap = pairCount > 0 ? totalSpatialGap / pairCount : 0;
  const targetGap = getDifficultyTargetGap(difficulty, path.length, profile);
  const difficultyScore = -Math.abs(averagePathGap - targetGap) * 5;
  const turnAnchorScore = sorted.reduce((sum, index) => sum + (turnImportance.get(index) ?? 0) * style.turnPriorityWeight, 0);
  const quickSolveMetrics = simulateQuickSolve(path, presetIndices, size, difficulty, profile);

  const pathSpreadScore = averagePathGap * 9;
  const spatialSpreadScore = averageSpatialGap * 14;
  const score = regionalCoverageScore
    + pathSpreadScore
    + spatialSpreadScore
    + difficultyScore
    + turnAnchorScore
    + quickSolveMetrics.score
    - consecutivePenalty
    - straightBandPenalty;

  return {
    score,
    consecutivePenalty,
    straightBandPenalty,
    regionalCoverageScore,
    pathSpreadScore,
    spatialSpreadScore,
    difficultyScore,
    turnAnchorScore,
    quickSolveScore: quickSolveMetrics.score,
    forcedRatio: quickSolveMetrics.forcedRatio,
    obviousSegments: quickSolveMetrics.obviousSegments,
  };
}

function pickBestCandidateByRegion(
  candidates: number[],
  path: Position[],
  size: number,
  regionLoad: Map<string, number>,
  selected: number[],
  difficulty: LevelDifficulty,
  turnImportance: Map<number, number>,
  random: () => number,
  profile?: LevelProfile | null,
): number {
  const style = getProfileStyle(difficulty, profile);
  let bestCandidate = candidates[0] ?? -1;
  let bestScore = Number.NEGATIVE_INFINITY;

  for (const candidate of candidates) {
    const point = path[candidate];
    if (!point) continue;
    const regionKey = getRegionKey(point, size);
    const baseScore = scoreCandidate(candidate, selected, path, random, difficulty, turnImportance, profile);
    const regionNeedBoost = (5 - (regionLoad.get(regionKey) ?? 0)) * style.regionWeight;
    const score = baseScore + regionNeedBoost;
    if (score > bestScore) {
      bestScore = score;
      bestCandidate = candidate;
    }
  }

  return bestCandidate;
}

function buildPresetLayoutCandidate(path: Position[], difficulty: LevelDifficulty, random: () => number, profile?: LevelProfile | null): PresetLayoutCandidate {
  const totalCells = path.length;
  const size = Math.sqrt(totalCells);
  const targetCount = chooseTargetRevealCount(totalCells, difficulty, random, profile);
  const presetIndices = new Set<number>([0, totalCells - 1]);
  const regionLoad = new Map<string, number>();
  const style = getProfileStyle(difficulty, profile);
  const turnImportance = getTurnImportance(path, size, random);

  const start = path[0];
  const end = path[totalCells - 1];
  if (start) regionLoad.set(getRegionKey(start, size), 1);
  if (end) {
    const key = getRegionKey(end, size);
    regionLoad.set(key, (regionLoad.get(key) ?? 0) + 1);
  }

  const prioritizedTurns = Array.from(turnImportance.entries())
    .sort((a, b) => b[1] - a[1]);
  const targetTurnAnchors = Math.min(
    targetCount - presetIndices.size,
    Math.max(1, Math.round(targetCount * style.turnRevealRatio))
  );

  let addedTurnAnchors = 0;
  for (const [turnIndex] of prioritizedTurns) {
    if (presetIndices.size >= targetCount || addedTurnAnchors >= targetTurnAnchors) break;
    const isFarEnough = Array.from(presetIndices.values())
      .every(existing => Math.abs(existing - turnIndex) >= style.minTurnAnchorGap);
    if (!isFarEnough) continue;

    presetIndices.add(turnIndex);
    addedTurnAnchors++;
    const point = path[turnIndex];
    if (point) {
      const key = getRegionKey(point, size);
      regionLoad.set(key, (regionLoad.get(key) ?? 0) + 1);
    }
  }

  while (presetIndices.size < targetCount) {
    const selected = Array.from(presetIndices.values()).sort((a, b) => a - b);
    const candidatePool: number[] = [];

    for (let idx = 1; idx < totalCells - 1; idx++) {
      if (presetIndices.has(idx)) continue;
      candidatePool.push(idx);
    }

    if (candidatePool.length === 0) break;

    const bestCandidate = pickBestCandidateByRegion(
      candidatePool,
      path,
      size,
      regionLoad,
      selected,
      difficulty,
      turnImportance,
      random,
      profile,
    );
    if (bestCandidate === -1) break;

    presetIndices.add(bestCandidate);
    const point = path[bestCandidate];
    if (point) {
      const regionKey = getRegionKey(point, size);
      regionLoad.set(regionKey, (regionLoad.get(regionKey) ?? 0) + 1);
    }
  }

  return {
    presetIndices,
    metrics: analyzePresetLayout(path, presetIndices, size, difficulty, turnImportance, profile),
  };
}

function selectPresetIndices(path: Position[], difficulty: LevelDifficulty, random: () => number, profile?: LevelProfile | null): Set<number> {
  const style = getProfileStyle(difficulty, profile);
  const candidates: PresetLayoutCandidate[] = [];

  for (let attempt = 0; attempt < style.presetAttempts; attempt++) {
    const layoutRandom = createPRNG(`${path.length}:${difficulty}:preset:${attempt}:${random()}`);
    candidates.push(buildPresetLayoutCandidate(path, difficulty, layoutRandom, profile));
  }

  candidates.sort((a, b) => b.metrics.score - a.metrics.score);
  return candidates[0]?.presetIndices ?? new Set<number>([0, path.length - 1]);
}

export function useLevelGenerator() {
  function generateLevel(seedStr: string, difficulty: LevelDifficulty, sizeOverride?: number | null) {
    const decodedSeed = decodeLevelSeed(seedStr);
    const packProfile = resolvePackLevelProfile(seedStr);
    const logicDifficulty = getLogicDifficulty(seedStr, difficulty);
    const size = decodedSeed?.gridSize ?? packProfile?.size ?? inferPackSeed(seedStr)?.size ?? getRandomSizeForDifficulty(seedStr, logicDifficulty, sizeOverride);
    const path = generateBestPath(seedStr, size, logicDifficulty, packProfile);

    const grid: GridCell[][] = [];
    for (let r = 0; r < size; r++) {
      const row: GridCell[] = [];
      for (let c = 0; c < size; c++) {
        row.push({ r, c, isPreset: false, presetNumber: null, currentNumber: null, isActive: false });
      }
      grid.push(row);
    }

    const presetIndices = selectPresetIndices(
      path,
      logicDifficulty,
      createPRNG(`${seedStr}:preset-root:${logicDifficulty}:${size}`),
      packProfile,
    );

    presetIndices.forEach(idx => {
      const p = path[idx];
      if (!p) return;
      grid[p.r]![p.c]!.isPreset = true;
      grid[p.r]![p.c]!.presetNumber = idx + 1;
    });

    const start = path[0];
    if (start) {
      grid[start.r]![start.c]!.currentNumber = 1;
      grid[start.r]![start.c]!.isActive = true;
    }

    return { grid, size, startCell: start ?? { r: 0, c: 0 }, fullPath: path };
  }

  return { generateLevel };
}
