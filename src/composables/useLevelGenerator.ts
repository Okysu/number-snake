import type { GridCell, Position, LevelDifficulty } from '../types/game';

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

// 8方向偏移量
const DIRS: [number, number][] = [
  [-1, 0], [1, 0], [0, -1], [0, 1],
  [-1, -1], [-1, 1], [1, -1], [1, 1]
];

export function useLevelGenerator() {
  function generateLevel(seedStr: string, difficulty: LevelDifficulty) {
    const random = createPRNG(seedStr);

    // 根据种子和难度决定网格尺寸
    let size = 5;
    const match = seedStr.match(/^(tutorial|abyss|void)-(\d+)$/);
    if (match && match[1] && match[2]) {
        const pack = match[1];
        const idx = parseInt(match[2], 10);
        if (pack === 'tutorial') {
           if (idx <= 3) size = 4;
           else if (idx <= 7) size = 5;
           else size = 6;
        } else if (pack === 'abyss') {
           if (idx <= 3) size = 5;
           else if (idx <= 6) size = 6;
           else if (idx <= 9) size = 7;
           else size = 8;
        } else if (pack === 'void') {
           if (idx <= 3) size = 6;
           else if (idx <= 7) size = 7;
           else if (idx <= 11) size = 8;
           else size = 9;
        }
    } else {
        if (difficulty === 'easy') size = Math.floor(random() * 2) + 5;       // 5-6
        else if (difficulty === 'normal') size = Math.floor(random() * 2) + 6; // 6-7
        else size = Math.floor(random() * 2) + 7;                              // 7-8
    }

    const totalCells = size * size;

    // 使用 Warnsdorff 启发式算法生成哈密顿路径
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

      const neighbors: { r: number; c: number; degree: number }[] = [];
      for (const dir of DIRS) {
        const nr = r + dir[0];
        const nc = c + dir[1];
        if (isValid(nr, nc)) {
          neighbors.push({ r: nr, c: nc, degree: getDegree(nr, nc) });
        }
      }

      // Warnsdorff: 优先选择可选邻居最少的格子（打破平局用随机）
      neighbors.sort((a, b) => {
        if (a.degree === b.degree) return random() - 0.5;
        return a.degree - b.degree;
      });

      for (const n of neighbors) {
        if (dfs(n.r, n.c)) return true;
      }

      visited[r]![c] = false;
      path.pop();
      return false;
    };

    // 从随机位置出发
    dfs(Math.floor(random() * size), Math.floor(random() * size));

    // 生成空白网格
    const grid: GridCell[][] = [];
    for (let r = 0; r < size; r++) {
      const row: GridCell[] = [];
      for (let c = 0; c < size; c++) {
        row.push({ r, c, isPreset: false, presetNumber: null, currentNumber: null, isActive: false });
      }
      grid.push(row);
    }

    // 根据难度决定预设检查点比例
    let ratio = 0.3;
    if (match && match[1] && match[2]) {
        const pack = match[1];
        const idx = parseInt(match[2], 10);
        if (pack === 'tutorial') {
             ratio = 0.4 - ((idx - 1) / 9) * 0.15; // 0.4 -> 0.25
        } else if (pack === 'abyss') {
             ratio = 0.25 - ((idx - 1) / 11) * 0.1; // 0.25 -> 0.15
        } else if (pack === 'void') {
             ratio = 0.15 - ((idx - 1) / 14) * 0.05; // 0.15 -> 0.10
        }
    } else {
        if (difficulty === 'normal') ratio = 0.2;
        if (difficulty === 'hard') ratio = 0.1;
    }

    const presetCount = Math.max(3, Math.floor(totalCells * ratio));
    const presetIndices = new Set<number>();

    // 起点和终点始终是锚点
    presetIndices.add(0);
    presetIndices.add(totalCells - 1);

    let logicDifficulty: 'easy'|'normal'|'hard' = difficulty;
    if (match && match[1]) {
        if (match[1] === 'tutorial') logicDifficulty = 'easy';
        else if (match[1] === 'abyss') logicDifficulty = 'normal';
        else if (match[1] === 'void') logicDifficulty = 'hard';
    }

    if (logicDifficulty === 'easy') {
        // 均匀面包屑：完美平滑的指引体验
        const interval = Math.max(2, Math.floor(totalCells / presetCount));
        for (let i = interval; i < totalCells - 1; i += interval) {
            presetIndices.add(i);
        }
    } else if (logicDifficulty === 'normal') {
        // 标准挑战：采用适中密度与小型聚簇断层，而非之前的纯随机
        const targetCount = Math.floor(totalCells * (0.30 + random() * 0.15));
        let currentIdx = Math.floor(random() * 4) + 2; 
        while (presetIndices.size < targetCount && currentIdx < totalCells - 2) {
            const clusterSize = Math.floor(random() * 3) + 2; // 2~4 个连续数字
            for (let i = 0; i < clusterSize; i++) {
                if (currentIdx + i < totalCells - 1) presetIndices.add(currentIdx + i);
            }
            // 中等跨度的断层
            currentIdx += clusterSize + Math.floor(random() * 6) + 6; 
        }
    } else {
        // 极境模式 (Hard)：超高密度大型聚簇加上绝望级大断层
        const targetCount = Math.floor(totalCells * (0.35 + random() * 0.15));
        
        let currentIdx = Math.floor(random() * 6) + 3; // 首部稍微跳过一点
        while (presetIndices.size < targetCount && currentIdx < totalCells - 3) {
            // 每簇 3~6 个相连数字
            const clusterSize = Math.floor(random() * 4) + 3; 
            for (let i = 0; i < clusterSize; i++) {
                if (currentIdx + i < totalCells - 1) {
                    presetIndices.add(currentIdx + i);
                }
            }
            // 产生至少跨越 10~18 步的历史大断层，彻底遮掩拓扑链接意图
            currentIdx += clusterSize + Math.floor(random() * 9) + 10; 
        }
    }

    presetIndices.forEach(idx => {
      const p = path[idx];
      if (!p) return; // forEach 中用 return 代替 continue
      grid[p.r]![p.c]!.isPreset = true;
      grid[p.r]![p.c]!.presetNumber = idx + 1; // 1-indexed
    });

    // 标记起始格
    const start = path[0];
    if (start) {
      grid[start.r]![start.c]!.currentNumber = 1;
      grid[start.r]![start.c]!.isActive = true;
    }

    return { grid, size, startCell: start ?? { r: 0, c: 0 }, fullPath: path };
  }

  return { generateLevel };
}
