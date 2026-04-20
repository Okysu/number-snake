<div align="center">

# Number Snake

**一款基于 Vue 3 + Tailwind CSS 构建的沉浸式极简数字连线解谜游戏。**

[![Vue 3](https://img.shields.io/badge/Vue.js-3.5.32-4FC08D?style=for-the-badge&logo=vue.js)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.2.2-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](#)

</div>

<br/>

> *从深渊到虚空，在幽光与数字的交织中寻找唯一解。*

**Number Snake** 是一款专注于沉浸感与逻辑推导的移动优先 Web 应用。游戏核心玩法借鉴了一笔画与哈密顿路径（Hamiltonian path）问题，玩家需要从数字 1 出发，通过 8 向滑动连线填满所有网格，并在严苛的步数限制下精确经过地图预设的检查点。

---

## 核心特性

- **纯粹的逻辑压榨**：在动态生成的网格中寻找那条横跨所有空白点的唯一解法路径。
- **极致的手势反馈**：重构了底层的原生级拖拽物理判定模块（elementFromPoint 指向碰撞检测），不仅完美支持移动端触屏，更杜绝了斜向连线常见的误触问题。
- **现代化视觉质感**：剔除了所有繁杂的装饰。全篇采用深色金属质感、沉浸式毛玻璃背景、霓虹指示光效（基于 TailwindCSS 深度定制）以及配合 GSAP 的流畅微动效。
- **多维游戏模式**：
  - **精选关卡**：横跨首章「觉醒」到极境「虚空」，融合了循序渐进的动态尺寸拓展机制（4x4 至 9x9）与硬核的跨章节解锁逻辑。
  - **每日挑战**：基于全球实时标准日期的种子码，全世界玩家每天面对相同的残局。
  - **随机试炼**：依托 Warnsdorff 启发式算法与 Mulberry32 伪随机数生成器，提供几乎无限的数学推导图库。
- **补给站经济闭环**：通关结算授予专属星星记录，并可在主页的星空补给站中兑换硬核辅助道具。内置四大核心技能：**探路**（揭示周边盲格）、**透视**（3秒全图正确解法揭示）、**清除** 与 **冻结**（时光快照存档机制）。

---

## 技术栈与架构

本项目的核心目标之一展示了轻量级现代 Web 工程的去中心化解法方案：

* **核心框架**: Vue 3.x `<script setup>` (Composition API 单向数据流，不依赖 Vuex / Pinia 等全局状态库，采用 Provide/Inject 与 Composables 替代)
* **路由管理**: 无需附加路由框架，利用单页面响应式状态分发控制核心大场面的无缝切换。
* **语言及构建**: TypeScript 严格空值安全范式 结合 Vite 极速原生构建。
* **样式驱动**: Tailwind CSS v4，高度自定义手搓每一个玻璃态渲染参数。
* **动画及交互**: GSAP 负责页面宏观调配过场，VueUse 处理浏览器本地数据持久化与底层物理设备震动。
* **矢量图标**: lucide-vue-next。

---

## 本地开发部署

确保您的工作环境已安装 Node.js (推荐 v20+) 和 pnpm 包管理器。

```bash
# 1. 克隆项目仓库
git clone https://github.com/your-username/number-snake.git
cd number-snake

# 2. 安装所有项目依赖
pnpm install

# 3. 启动 Vite 本地开发服务器
pnpm run dev
```

服务启动后，可在浏览器打开生成的 Localhost 链接。推荐使用开发者工具中的**移动设备模拟器**享受最佳的沉浸纵向游玩视角及触碰调试反馈。

---

## 核心规则与指南

1. **起点准则**：必须由地图中处于发光激活态的数字 1 方块起手滑动。
2. **连接操作**：手指按住不放，可以向相邻的上、下、左、右以及对角线斜角移动划线。
3. **退回倒带**：向着已经走过的上一个数字节点反向牵引，即可实现无缝回退。
4. **检查点刚性限制**：地图内出现的深灰色数值方块必须在路径长度完全吻合的绝对时刻踏入，不可早进，不可晚入。
5. **胜利判定条件**：利用一笔连线逻辑彻底覆盖盘面的每一个空白方格。

## 开源协议

MIT License
