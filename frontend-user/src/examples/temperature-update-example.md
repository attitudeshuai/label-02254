# 高炉温度更新接口使用说明

## 数据映射关系

### 1. 数据顺序对应关系

**`generateTemperatureData()` 返回的数组顺序（从上到下）：**
```
索引0: 炉喉 (Throat)
索引1: 炉身上部 (Upper Shaft)
索引2: 炉身中部 (Middle Shaft)
索引3: 炉身下部 (Lower Shaft)
索引4: 炉腰 (Belly)
索引5: 炉腹 (Bosh)
索引6: 炉缸上部 (Upper Hearth)
索引7: 炉缸下部 (Lower Hearth)
```

**3D 模型高度映射：**
```
模型 Y 坐标范围: -7.6 (底部) ~ 7.6 (顶部)
heightRatio = (y + 7.6) / 15.2
            = 0.0 (顶部炉喉) ~ 1.0 (底部炉缸)
```

**映射对应：**
```
heightRatio 0.0 ~ 0.125 → 索引0: 炉喉
heightRatio 0.125 ~ 0.25 → 索引1: 炉身上部
heightRatio 0.25 ~ 0.375 → 索引2: 炉身中部
heightRatio 0.375 ~ 0.5 → 索引3: 炉身下部
heightRatio 0.5 ~ 0.625 → 索引4: 炉腰
heightRatio 0.625 ~ 0.75 → 索引5: 炉腹
heightRatio 0.75 ~ 0.875 → 索引6: 炉缸上部
heightRatio 0.875 ~ 1.0 → 索引7: 炉缸下部
```

## 使用示例

### 方式1：直接使用 generateTemperatureData()

这是最简单的方式，直接传入函数返回的对象数组。

```vue
<template>
  <div>
    <BlastFurnace3D ref="furnaceRef" />
    <button @click="refreshTemperature">刷新温度</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import BlastFurnace3D from '../components/BlastFurnace3D.vue'
import { generateTemperatureData } from '../utils/mockData.js'

const furnaceRef = ref(null)

// 方式1: 直接传入 generateTemperatureData() 返回的对象数组
function refreshTemperature() {
  const tempData = generateTemperatureData(50)
  furnaceRef.value.updateTemperature(tempData)
}

// 定时刷新温度
let timer = null
onMounted(() => {
  timer = setInterval(() => {
    refreshTemperature()
  }, 2000)
})

onBeforeUnmount(() => {
  clearInterval(timer)
})
</script>
```

### 方式2：传入温度值数组

如果你只有温度数值，可以直接传入数字数组。

```javascript
// 温度数组顺序必须与 FURNACE_ZONES 一致
const tempArray = [
  250,   // 炉喉
  450,   // 炉身上部
  680,   // 炉身中部
  920,   // 炉身下部
  1100,  // 炉腰
  1350,  // 炉腹
  1480,  // 炉缸上部
  1520   // 炉缸下部
]

furnaceRef.value.updateTemperature(tempArray)
```

### 方式3：使用函数回调（最灵活）

通过函数可以实现更复杂的温度分布逻辑。

```javascript
// 根据高度比例计算温度
furnaceRef.value.updateTemperature((heightRatio, y, index) => {
  // heightRatio: 0(顶部) ~ 1(底部)
  // y: 顶点Y坐标 -7.6(底部) ~ 7.6(顶部)
  // index: 顶点索引
  
  // 线性渐变: 顶部 200°C → 底部 1600°C
  return 200 + heightRatio * 1400
})

// 带噪声的温度分布
furnaceRef.value.updateTemperature((heightRatio) => {
  const baseTemp = 200 + heightRatio * 1400
  const noise = (Math.random() - 0.5) * 100
  return Math.max(200, Math.min(1600, baseTemp + noise))
})

// 分层温度
furnaceRef.value.updateTemperature((heightRatio) => {
  if (heightRatio < 0.25) return 400      // 上部区域
  if (heightRatio < 0.5) return 800       // 中部区域
  if (heightRatio < 0.75) return 1200     // 中下部区域
  return 1500                             // 底部区域
})
```

### 方式4：单一温度值（整体均匀）

```javascript
// 整个高炉设置为统一温度
furnaceRef.value.updateTemperature(1000)
```

## 实际项目中的集成示例

假设你有一个实时数据获取的场景：

```javascript
import { ref, watch } from 'vue'
import BlastFurnace3D from '../components/BlastFurnace3D.vue'
import { useTemperatureStore } from '../stores/temperature.js'

const furnaceRef = ref(null)
const tempStore = useTemperatureStore()

// 监听 store 中的温度数据变化
watch(() => tempStore.temperatureData, (newData) => {
  // newData 格式与 generateTemperatureData 返回一致
  furnaceRef.value.updateTemperature(newData)
}, { deep: true })

// 或者手动触发更新
async function fetchAndUpdateTemperature() {
  const response = await fetch('/api/furnace/temperature')
  const data = await response.json()
  // data.zones 应该是按顺序排列的温度数组
  furnaceRef.value.updateTemperature(data.zones)
}
```

## 注意事项

1. **数据顺序很重要**：数组顺序必须是从炉喉到炉缸，不能颠倒
2. **温度范围**：建议温度在 200°C ~ 1600°C 之间，超出范围会被截断
3. **性能考虑**：温度更新会遍历所有顶点，建议更新频率不要超过 10Hz
4. **顶点数量**：当前模型约有 72 * 4 = 288 个顶点，每次更新是轻量级操作
