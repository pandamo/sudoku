# 数独 (Sudoku)

一款面向移动端与桌面端的纯本地离线数独网页游戏，支持 PWA 添加到主屏幕离线畅玩。

## 功能特性

- **分级关卡与随机出题**
  - 内置 **1~5 星**共 **45 个唯一解固定关卡**（每星级 9 关），按星级递进解锁。
  - 通关任意星级全部 9 关后，解锁该星级的**随机关**模式。
  - 随机关通过 **Web Worker** 在后台线程生成，采用 **180° 旋转对称挖洞** 与人手逻辑技巧评级（Naked/Hidden Singles、Pointing/Claiming、Naked/Hidden Pairs、Naked Triples、X-Wing）。
- **双九宫格操作体验**
  - 左侧九宫格填入确认数字，右侧九宫格（`➊`~`➒`）标记候选笔记，支持手机端触控震动反馈。
  - **智能提示**：自动为所有空格填充当前有效候选数字。
  - **撤销 / 重做**：支持最多 150 步历史记录回退与恢复。
  - **自动高亮**：选中空格时高亮同行/同列/同宫；选中已填数字或点击键盘数字时高亮棋盘对应数字与候选。
- **个性化主题与离线支持**
  - 内置 **CSS `--theme-hue`** 动态色调系统，支持预设色板与 0°~360° 自由调色，语义状态色保持稳定不变。
  - 所有字体（内联 `GoogleSansFlex-number` 数字字体）与 SVG 图标均本地打包，不依赖外部 CDN。
  - 接入 **vite-plugin-pwa**，手机浏览器“添加到主屏幕”后可完整离线运行，游戏进度与用时自动保存至 `localStorage`。

## 技术栈

- **框架**：Vue 3 (`<script setup>`)
- **构建与 PWA**：Vite 6 + `vite-plugin-pwa` (Workbox)
- **样式**：Tailwind CSS 3 + CSS Custom Properties
- **测试**：Vitest

## 目录结构

```text
├── index.html                  # 页面入口与 PWA/Favicon 配置
├── public/favicon.svg          # PWA Manifest 图标
├── src/
│   ├── App.vue                 # 根组件与主题变量同步
│   ├── main.js                 # 应用挂载入口
│   ├── style.css               # 主题变量、内联字体与基础样式
│   ├── assets/favicon.svg      # 网页图标源文件
│   ├── components/
│   │   ├── AppIcon.vue         # 本地内联 SVG 图标集
│   │   ├── DualKeypad.vue      # 确认/候选双九宫格键盘
│   │   ├── GameToolbar.vue     # 撤销/重做/提示/设置/首页工具栏
│   │   ├── SettingsModal.vue   # 主题色调与重开弹窗
│   │   ├── SudokuBoard.vue     # 9×9 数独棋盘渲染组件
│   │   └── VictoryModal.vue    # 通关结算弹窗
│   ├── core/
│   │   ├── constants.js        # 共享常量（圆形数字映射等）
│   │   ├── levelsData.js       # 45 个唯一解固定关卡数据
│   │   └── sudokuEngine.js     # 位掩码求解器、评级器与题目生成器
│   ├── store/
│   │   └── gameStore.js        # 关卡进度、设置与本地持久化管理
│   ├── views/
│   │   ├── HomeView.vue        # 首页与选关视图
│   │   └── GameView.vue        # 对局主视图与快捷键控制
│   └── workers/
│       └── puzzleWorker.js     # 随机出题 Web Worker
└── tests/
    └── sudoku.test.js          # 关卡唯一解与状态管理单元测试
```

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动本地开发服务器
pnpm dev

# 运行单元测试
pnpm test

# 构建生产版本（含 PWA Service Worker 与离线资源清单）
pnpm build

# 本地预览生产构建
pnpm preview
```

## 桌面端快捷键

| 按键 | 功能 |
| --- | --- |
| `1` ~ `9` | 填入确认数字（未选空格时高亮对应数字） |
| `Shift + 1` ~ `9` | 切换选中格的候选笔记 |
| `方向键` | 移动当前选中的单元格 |
| `Backspace` / `Delete` / `0` | 清除当前选中格的数字与笔记 |
| `Ctrl/Cmd + Z` | 撤销 |
| `Ctrl/Cmd + Y` / `Ctrl/Cmd + Shift + Z` | 重做 |
