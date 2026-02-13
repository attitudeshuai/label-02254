<template>
  <div class="app-container">
    <div class="app-header">
      <div class="header-left">
        <el-icon :size="22" color="#4488aa"><Monitor /></el-icon>
        <span class="header-title">三维高炉温度场监测系统</span>
      </div>
      <div class="header-right">
        <span class="header-time">{{ currentTime }}</span>
        <el-tag type="success" size="small" effect="dark">在线</el-tag>
      </div>
    </div>

    <div class="app-body">
      <TemperaturePanel :data="temperatureData" />
      <div class="scene-wrapper">
        <BlastFurnace3D ref="furnace3d" />
        <ColorLegend />
      </div>
      <StructurePanel :data="structureData" :layers="layerHeights" />
    </div>

    <ControlBar
      :is-rotating="isRotating"
      :is-updating="isUpdating"
      @toggle-rotate="toggleRotate"
      @toggle-update="toggleUpdate"
      @reset-camera="resetCamera"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { Monitor } from '@element-plus/icons-vue'
import BlastFurnace3D from './components/BlastFurnace3D.vue'
import TemperaturePanel from './components/TemperaturePanel.vue'
import StructurePanel from './components/StructurePanel.vue'
import ControlBar from './components/ControlBar.vue'
import ColorLegend from './components/ColorLegend.vue'
import {
  generateTemperatureData,
  generateStructureData,
  generateLayerHeights
} from './utils/mockData.js'

const furnace3d = ref(null)
const isRotating = ref(true)
const isUpdating = ref(true)
const currentTime = ref('')
const temperatureData = ref([])
const structureData = ref([])
const layerHeights = ref([])

let timeTimer = null
let dataTimer = null

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  })
}

function refreshData() {
  const temps = generateTemperatureData()
  temperatureData.value = temps
  const layers = generateLayerHeights()
  layers.forEach((layer, i) => {
    if (temps[i]) {
      layer.temp = temps[i].temperature
    }
  })
  layerHeights.value = layers
}

function toggleRotate() {
  isRotating.value = !isRotating.value
  if (furnace3d.value) {
    furnace3d.value.setAutoRotate(isRotating.value)
  }
}

function toggleUpdate() {
  isUpdating.value = !isUpdating.value
  if (isUpdating.value) {
    dataTimer = setInterval(refreshData, 3000)
  } else {
    clearInterval(dataTimer)
  }
}

function resetCamera() {
  if (furnace3d.value) {
    furnace3d.value.resetCamera()
  }
}

onMounted(() => {
  updateTime()
  timeTimer = setInterval(updateTime, 1000)
  structureData.value = generateStructureData()
  refreshData()
  dataTimer = setInterval(refreshData, 3000)
})

onBeforeUnmount(() => {
  clearInterval(timeTimer)
  clearInterval(dataTimer)
})
</script>

<style lang="scss" scoped>
.app-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #0d1117 0%, #161b22 50%, #0d1117 100%);
}

.app-header {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: rgba(22, 33, 62, 0.8);
  border-bottom: 1px solid var(--border-color);
  backdrop-filter: blur(10px);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: 2px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-time {
  font-family: 'Roboto Mono', monospace;
  font-size: 13px;
  color: var(--text-secondary);
}

.app-body {
  flex: 1;
  display: flex;
  overflow: hidden;
  padding: 16px;
  gap: 16px;
}

.scene-wrapper {
  flex: 1;
  position: relative;
  border-radius: var(--card-radius);
  overflow: hidden;
  background: radial-gradient(ellipse at center, #1a2332 0%, #0d1117 70%);
  border: 1px solid var(--border-color);
  box-shadow: var(--card-shadow);
}
</style>
