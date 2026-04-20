import { ref, computed } from 'vue';
import type { GameState, Position, LevelDifficulty } from '../types/game';
import { useLevelGenerator } from './useLevelGenerator';
import { useStorage } from './useStorage';

// 全局单例状态，确保所有组件使用相同数据
const gameState = ref<GameState | null>(null);
const solutionPath = ref<Position[]>([]); // 生成器的完整路径，供透视道具使用

export function useGameLogic() {
  const { generateLevel } = useLevelGenerator();
  // 必须在组件 setup 中调用
  const { inventory } = useStorage();

  const initGame = (seed: string, difficulty: LevelDifficulty) => {
    const generated = generateLevel(seed, difficulty);
    solutionPath.value = generated.fullPath;

    gameState.value = {
      grid: generated.grid,
      path: [generated.startCell],
      presets: [],
      gridSize: generated.size,
      isWon: false,
      isFreezeActive: false,
      frozenPath: null,
      xrayActiveUntil: null,
    };
  };

  const currentNumber = computed(() => {
    return gameState.value?.path.length ?? 0;
  });

  const getCell = (r: number, c: number) => {
    const state = gameState.value;
    if (!state) return null;
    if (r < 0 || r >= state.gridSize || c < 0 || c >= state.gridSize) return null;
    const row = state.grid[r];
    if (!row) return null;
    return row[c] ?? null;
  };

  const attemptEnter = (r: number, c: number) => {
    const state = gameState.value;
    if (!state || state.isWon) return;
    const targetCell = getCell(r, c);
    if (!targetCell) return;

    // 若格子已在路径上，则视为回退操作
    if (targetCell.isActive) {
      const idx = state.path.findIndex(p => p.r === r && p.c === c);
      if (idx !== -1 && idx < state.path.length - 1) {
        revertTo(idx);
      }
      return;
    }

    const last = state.path[state.path.length - 1];
    if (!last) return;

    // 检查 8 方向相邻性
    const dr = Math.abs(last.r - r);
    const dc = Math.abs(last.c - c);
    if (dr > 1 || dc > 1 || (dr === 0 && dc === 0)) return;

    // 新格子合法性检查
    const nextNum = currentNumber.value + 1;

    if (targetCell.isPreset) {
      if (targetCell.presetNumber !== nextNum) {
        return; // 预设数字不匹配，不能进入
      }
    }

    // 进入格子
    targetCell.isActive = true;
    targetCell.currentNumber = nextNum;
    state.path.push({ r, c });

    // 胜负检测
    if (state.path.length === state.gridSize * state.gridSize) {
      state.isWon = true;
    }
  };

  const revertTo = (index: number) => {
    const state = gameState.value;
    if (!state) return;

    const removed = state.path.splice(index + 1);
    for (const p of removed) {
      const row = state.grid[p.r];
      if (!row) continue;
      const cell = row[p.c];
      if (!cell) continue;
      cell.isActive = false;
      cell.currentNumber = null;
    }
  };

  // ----- 道具系统 -----
  const useHint = (): Position[] => {
    const state = gameState.value;
    if (!state || state.isWon) return [];
    if (inventory.value.hint <= 0) return [];

    inventory.value.hint--;
    const last = state.path[state.path.length - 1];
    if (!last) return [];
    const nextNum = currentNumber.value + 1;

    const validNeighbors: Position[] = [];
    const dirs: [number, number][] = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];

    for (const dir of dirs) {
      const cell = getCell(last.r + dir[0], last.c + dir[1]);
      if (cell && !cell.isActive) {
        if (!cell.isPreset || cell.presetNumber === nextNum) {
          validNeighbors.push({ r: cell.r, c: cell.c });
        }
      }
    }
    return validNeighbors;
  };

  const useXray = () => {
    if (!gameState.value || gameState.value.isWon) return;
    if (inventory.value.xray <= 0) return;
    inventory.value.xray--;
    gameState.value.xrayActiveUntil = Date.now() + 3000;
  };

  const useClear = () => {
    if (!gameState.value || gameState.value.isWon) return;
    // if (inventory.value.clear <= 0) return; 保持无限或者跟随inventory
    revertTo(0);
  };

  const useFreeze = () => {
    if (!gameState.value || gameState.value.isWon) return;
    if (inventory.value.freeze <= 0) return;
    inventory.value.freeze--;
    gameState.value.isFreezeActive = true;
    gameState.value.frozenPath = JSON.parse(JSON.stringify(gameState.value.path));
  };

  const resolveFreeze = (merge: boolean) => {
    const state = gameState.value;
    if (!state) return;
    if (merge) {
      state.isFreezeActive = false;
      state.frozenPath = null;
    } else {
      const frozenCopy = state.frozenPath;
      if (frozenCopy) {
        // 清空当前路径标记
        for (const pos of state.path) {
          const row = state.grid[pos.r];
          if (!row) continue;
          const cell = row[pos.c];
          if (!cell) continue;
          cell.isActive = false;
          cell.currentNumber = null;
        }

        // 恢复冻结书签时的路径
        state.path = frozenCopy;
        for (let idx = 0; idx < state.path.length; idx++) {
          const pos = state.path[idx]!;
          const row = state.grid[pos.r];
          if (!row) continue;
          const cell = row[pos.c];
          if (!cell) continue;
          cell.isActive = true;
          cell.currentNumber = idx + 1;
        }

        state.isFreezeActive = false;
        state.frozenPath = null;
      }
    }
  };

  return {
    gameState,
    solutionPath,
    currentNumber,
    initGame,
    attemptEnter,
    useHint,
    useXray,
    useClear,
    useFreeze,
    resolveFreeze
  };
}
