# 三维高炉温度模型 - 项目设计文档

## 1. 系统架构

```mermaid
flowchart TD
    A[Vue 3 App] --> B[Three.js 3D Scene]
    A --> C[Element Plus UI]
    B --> D[高炉几何体生成]
    B --> E[温度场着色]
    B --> F[底座角度图]
    D --> G[LatheGeometry 旋转体]
    E --> H[顶点颜色插值]
    E --> I[温度数据模拟器]
    F --> J[CircleGeometry + 刻度]
    A --> K[左侧层高面板]
    A --> L[右侧层高面板]
    K --> M[模拟层高数据]
    L --> M
```

## 2. 高炉结构说明

高炉从上到下分为以下区域：
- 炉喉 (Throat) - 顶部最窄处
- 炉身 (Shaft) - 向下逐渐变宽
- 炉腰 (Belly) - 最宽处
- 炉腹 (Bosh) - 向下收窄
- 炉缸 (Hearth) - 底部圆柱

## 3. 温度场配色方案

| 温度范围 | 颜色 | HEX |
|---------|------|-----|
| 1500°C+ | 红色 | #FF2D00 |
| 1200-1500°C | 橙红 | #FF6B00 |
| 900-1200°C | 黄色 | #FFD700 |
| 600-900°C | 黄绿 | #7FFF00 |
| 300-600°C | 绿色 | #00CC66 |
| 0-300°C | 蓝色 | #0066FF |

## 4. UI/UX 规范

- 主色调: #1a1a2e (深色背景)
- 辅助色: #16213e
- 强调色: #0f3460
- 文字色: #e0e0e0
- 卡片圆角: 8px
- 卡片阴影: 0 4px 16px rgba(0,0,0,0.3)
- 间距基准: 8px / 16px / 24px
- 字体: 'Roboto Mono', monospace (数据), 'Microsoft YaHei' (中文)

## 5. 页面布局

```
+------------------+------------------------+------------------+
|                  |                        |                  |
|   左侧层高面板    |    Three.js 3D 场景     |   右侧层高面板    |
|   (温度数据)      |    (高炉温度模型)        |   (结构数据)      |
|                  |                        |                  |
|                  |      底座角度图          |                  |
|                  |                        |                  |
+------------------+------------------------+------------------+
|                    底部控制栏                                  |
+--------------------------------------------------------------+
```

## 6. 组件结构

```
src/
├── App.vue
├── main.js
├── components/
│   ├── BlastFurnace3D.vue      # 3D场景主组件
│   ├── TemperaturePanel.vue     # 左侧温度层高面板
│   ├── StructurePanel.vue       # 右侧结构层高面板
│   ├── ControlBar.vue           # 底部控制栏
│   └── ColorLegend.vue          # 温度色标图例
├── utils/
│   ├── furnaceGeometry.js       # 高炉几何体生成
│   ├── temperatureField.js      # 温度场数据与着色
│   └── mockData.js              # 模拟数据生成
└── styles/
    └── global.scss              # 全局样式
```
