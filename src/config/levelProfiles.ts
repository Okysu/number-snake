import type { LevelDifficulty, LevelProfile, LevelProfileTuning } from '../types/game';

type PackId = LevelProfile['packId'];

interface PackCurveOptions {
  start: number;
  end: number;
  toothPattern: number[];
  spikeEvery?: number;
  spikeBoost?: number;
  reliefEvery?: number;
  reliefDrop?: number;
}

interface ProfileArchetype {
  key: string;
  label: string;
  tags: string[];
  tuning: LevelProfileTuning;
}

interface PackSpec {
  difficulty: LevelDifficulty;
  sizes: number[];
  curve: PackCurveOptions;
  archetypes: ProfileArchetype[];
  archetypeSequence: number[];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function createJaggedDifficultyCurve(length: number, options: PackCurveOptions): number[] {
  const values: number[] = [];

  for (let i = 0; i < length; i++) {
    const progress = length <= 1 ? 1 : i / (length - 1);
    const base = options.start + (options.end - options.start) * progress;
    const tooth = options.toothPattern[i % options.toothPattern.length] ?? 0;
    const spike = options.spikeEvery && (i + 1) % options.spikeEvery === 0 ? (options.spikeBoost ?? 0) : 0;
    const relief = options.reliefEvery && (i + 1) % options.reliefEvery === 0 ? -(options.reliefDrop ?? 0) : 0;
    values.push(round2(clamp(base + tooth + spike + relief, 0, 1)));
  }

  return values;
}

function scaleTuning(tuning: LevelProfileTuning, intensity: number): LevelProfileTuning {
  const pressure = intensity - 0.5;
  const revealLift = round2(-pressure * 0.05);
  const turnLift = round2(pressure * 0.08);

  return {
    ...tuning,
    revealRatioShift: tuning.revealRatioShift
      ? [
        round2((tuning.revealRatioShift[0] ?? 0) + revealLift),
        round2((tuning.revealRatioShift[1] ?? 0) + revealLift),
      ]
      : [revealLift, revealLift],
    targetTurnDensityShift: round2((tuning.targetTurnDensityShift ?? 0) + turnLift),
    minTurnAnchorGapShift: (tuning.minTurnAnchorGapShift ?? 0) + (pressure > 0.18 ? 1 : 0),
    pathAttemptsDelta: (tuning.pathAttemptsDelta ?? 0) + (intensity > 0.7 ? 1 : 0),
    presetAttemptsDelta: (tuning.presetAttemptsDelta ?? 0) + (intensity > 0.76 ? 1 : 0),
    regionWeightShift: round2((tuning.regionWeightShift ?? 0) - pressure * 1.2),
    turnPriorityWeightMultiplier: round2((tuning.turnPriorityWeightMultiplier ?? 1) - pressure * 0.16),
    runPenaltyWeightMultiplier: round2((tuning.runPenaltyWeightMultiplier ?? 1) + pressure * 0.18),
    straightBandPenaltyWeightMultiplier: round2((tuning.straightBandPenaltyWeightMultiplier ?? 1) + pressure * 0.24),
    solverPenaltyWeightMultiplier: round2((tuning.solverPenaltyWeightMultiplier ?? 1) + pressure * 0.32),
    targetForcedRatioShift: round2((tuning.targetForcedRatioShift ?? 0) - pressure * 0.06),
    obviousSegmentThresholdShift: round2((tuning.obviousSegmentThresholdShift ?? 0) - pressure * 0.05),
    targetGapOffset: (tuning.targetGapOffset ?? 0) + (intensity > 0.6 ? 1 : 0),
  };
}

const PACK_SPECS: Record<PackId, PackSpec> = {
  tutorial: {
    difficulty: 'easy',
    sizes: [4, 4, 4, 5, 5, 5, 5, 6, 6, 6],
    curve: {
      start: 0.08,
      end: 0.62,
      toothPattern: [-0.03, 0.05, -0.01, 0.07],
      spikeEvery: 4,
      spikeBoost: 0.04,
      reliefEvery: 5,
      reliefDrop: 0.05,
    },
    archetypes: [
      {
        key: 'guided-entry',
        label: '导向入门',
        tags: ['教学', '高揭示', '低压'],
        tuning: {
          revealRatioShift: [0.07, 0.08],
          targetTurnDensityShift: -0.08,
          turnRevealRatioMultiplier: 1.25,
          minTurnAnchorGapShift: -1,
          turnPriorityWeightMultiplier: 1.2,
          targetForcedRatioShift: 0.08,
          obviousSegmentThresholdShift: 0.08,
          targetGapOffset: -1,
        },
      },
      {
        key: 'staggered-ladder',
        label: '阶梯错落',
        tags: ['锯齿', '转折提示'],
        tuning: {
          revealRatioShift: [0.03, 0.04],
          targetTurnDensityShift: -0.03,
          turnRevealRatioMultiplier: 1.12,
          turnPriorityWeightMultiplier: 1.1,
          straightBandPenaltyWeightMultiplier: 1.08,
        },
      },
      {
        key: 'crossroad-drill',
        label: '路口训练',
        tags: ['分叉', '区域切换'],
        tuning: {
          targetTurnDensityShift: 0.04,
          minTurnAnchorGapShift: 1,
          regionWeightShift: 1,
          turnPriorityWeightMultiplier: 0.94,
          solverPenaltyWeightMultiplier: 1.08,
        },
      },
      {
        key: 'weave-memory',
        label: '交织记忆',
        tags: ['轻记忆', '低揭示'],
        tuning: {
          revealRatioShift: [-0.03, -0.02],
          targetTurnDensityShift: 0.08,
          turnRevealRatioMultiplier: 0.9,
          runPenaltyWeightMultiplier: 1.08,
          solverPenaltyWeightMultiplier: 1.15,
          targetForcedRatioShift: -0.04,
        },
      },
    ],
    archetypeSequence: [0, 1, 0, 2, 1, 2, 1, 3, 2, 3],
  },
  abyss: {
    difficulty: 'normal',
    sizes: [5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8],
    curve: {
      start: 0.28,
      end: 0.82,
      toothPattern: [-0.05, 0.07, -0.02, 0.09, -0.01],
      spikeEvery: 3,
      spikeBoost: 0.05,
      reliefEvery: 4,
      reliefDrop: 0.06,
    },
    archetypes: [
      {
        key: 'misdirection',
        label: '误导分流',
        tags: ['假线索', '节奏切换'],
        tuning: {
          revealRatioShift: [-0.01, 0],
          targetTurnDensityShift: 0.05,
          turnRevealRatioMultiplier: 0.95,
          runPenaltyWeightMultiplier: 1.05,
          solverPenaltyWeightMultiplier: 1.12,
        },
      },
      {
        key: 'switchback',
        label: '折返压迫',
        tags: ['连续转折', '锯齿推进'],
        tuning: {
          targetTurnDensityShift: 0.1,
          minTurnAnchorGapShift: 1,
          straightBandPenaltyWeightMultiplier: 1.18,
          targetGapOffset: 1,
        },
      },
      {
        key: 'island-bridges',
        label: '孤岛桥接',
        tags: ['区域覆盖', '远距连接'],
        tuning: {
          revealRatioShift: [-0.03, -0.02],
          regionWeightShift: 1.8,
          turnPriorityWeightMultiplier: 0.92,
          targetGapOffset: 1,
        },
      },
      {
        key: 'feint-weave',
        label: '虚晃交织',
        tags: ['记忆负担', '低强制'],
        tuning: {
          revealRatioShift: [-0.05, -0.04],
          targetTurnDensityShift: 0.12,
          runPenaltyWeightMultiplier: 1.12,
          solverPenaltyWeightMultiplier: 1.2,
          targetForcedRatioShift: -0.05,
        },
      },
    ],
    archetypeSequence: [0, 1, 0, 2, 1, 2, 3, 1, 3, 2, 3, 1],
  },
  void: {
    difficulty: 'hard',
    sizes: [6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8, 9, 9, 9, 9],
    curve: {
      start: 0.52,
      end: 0.97,
      toothPattern: [-0.04, 0.08, -0.03, 0.1, -0.01, 0.05],
      spikeEvery: 3,
      spikeBoost: 0.04,
      reliefEvery: 5,
      reliefDrop: 0.04,
    },
    archetypes: [
      {
        key: 'compression-field',
        label: '压缩场',
        tags: ['低揭示', '紧凑推理'],
        tuning: {
          revealRatioShift: [-0.05, -0.04],
          targetTurnDensityShift: 0.08,
          runPenaltyWeightMultiplier: 1.1,
          solverPenaltyWeightMultiplier: 1.12,
        },
      },
      {
        key: 'false-symmetry',
        label: '伪对称',
        tags: ['镜像诱导', '辨识负担'],
        tuning: {
          revealRatioShift: [-0.06, -0.05],
          targetTurnDensityShift: 0.12,
          turnRevealRatioMultiplier: 0.82,
          targetForcedRatioShift: -0.05,
          solverPenaltyWeightMultiplier: 1.18,
        },
      },
      {
        key: 'shattered-islands',
        label: '碎岛穿梭',
        tags: ['跨区跳跃', '长距离约束'],
        tuning: {
          revealRatioShift: [-0.04, -0.03],
          regionWeightShift: 2.1,
          turnPriorityWeightMultiplier: 0.9,
          targetGapOffset: 2,
        },
      },
      {
        key: 'razor-switchback',
        label: '刀锋折返',
        tags: ['高折返', '重惩罚'],
        tuning: {
          targetTurnDensityShift: 0.16,
          minTurnAnchorGapShift: 1,
          straightBandPenaltyWeightMultiplier: 1.24,
          runPenaltyWeightMultiplier: 1.15,
          targetForcedRatioShift: -0.06,
        },
      },
      {
        key: 'entropy-weave',
        label: '熵化编织',
        tags: ['终局', '多段记忆'],
        tuning: {
          pathAttemptsDelta: 1,
          presetAttemptsDelta: 1,
          revealRatioShift: [-0.08, -0.06],
          targetTurnDensityShift: 0.2,
          turnRevealRatioMultiplier: 0.78,
          solverPenaltyWeightMultiplier: 1.28,
          targetForcedRatioShift: -0.08,
          targetGapOffset: 2,
        },
      },
    ],
    archetypeSequence: [0, 1, 0, 2, 1, 3, 2, 3, 1, 4, 2, 4, 3, 4, 4],
  },
};

function buildLevelProfile(packId: PackId, levelIndex: number): LevelProfile | null {
  const spec = PACK_SPECS[packId];
  const intensityCurve = createJaggedDifficultyCurve(spec.sizes.length, spec.curve);
  const size = spec.sizes[levelIndex - 1];
  const intensity = intensityCurve[levelIndex - 1];
  const archetypeIndex = spec.archetypeSequence[levelIndex - 1];
  const archetype = archetypeIndex === undefined ? undefined : spec.archetypes[archetypeIndex];

  if (!size || intensity === undefined || !archetype) return null;

  return {
    id: `${packId}-${levelIndex}-${archetype.key}`,
    packId,
    levelIndex,
    difficulty: spec.difficulty,
    size,
    intensity,
    label: archetype.label,
    tags: archetype.tags,
    tuning: scaleTuning(archetype.tuning, intensity),
  };
}

export function resolvePackLevelProfile(seedStr: string): LevelProfile | null {
  const match = seedStr.match(/^(tutorial|abyss|void)-(\d+)$/);
  if (!match || !match[1] || !match[2]) return null;

  const packId = match[1] as PackId;
  const levelIndex = parseInt(match[2], 10);
  if (Number.isNaN(levelIndex)) return null;

  return buildLevelProfile(packId, levelIndex);
}
