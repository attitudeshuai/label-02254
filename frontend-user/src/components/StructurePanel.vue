<template>
  <div class="panel structure-panel">
    <div class="panel-header">
      <el-icon :size="16" color="#4488aa"><DataLine /></el-icon>
      <span>层高与结构</span>
    </div>
    <div class="panel-body">
      <!-- 层高数据 -->
      <div class="section-title">层高数据</div>
      <div
        v-for="(layer, index) in layers"
        :key="index"
        class="layer-item"
      >
        <div class="layer-header">
          <span class="layer-zone">{{ layer.zone }}</span>
          <span class="layer-height">{{ layer.height }}</span>
        </div>
        <div class="layer-range">{{ layer.range }}</div>
        <div v-if="layer.temp" class="layer-temp">
          <span class="temp-dot" :style="{ background: getTempColor(layer.temp) }"></span>
          <span class="temp-text">{{ layer.temp }}°C</span>
        </div>
      </div>

      <!-- 结构参数 -->
      <div class="section-title" style="margin-top: 16px;">结构参数</div>
      <div
        v-for="(item, index) in data"
        :key="'s-' + index"
        class="struct-item"
      >
        <span class="struct-label">{{ item.label }}</span>
        <span class="struct-value">{{ item.value }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { DataLine } from '@element-plus/icons-vue'

defineProps({
  data: { type: Array, default: () => [] },
  layers: { type: Array, default: () => [] }
})

function getTempColor(temp) {
  const t = (temp - 200) / 1400
  if (t > 0.75) return '#FF2D00'
  if (t > 0.5) return '#FF6B00'
  if (t > 0.35) return '#FFD700'
  if (t > 0.2) return '#00CC66'
  return '#0066FF'
}
</script>

<style lang="scss" scoped>
.panel {
  width: 260px;
  flex-shrink: 0;
  background: rgba(22, 33, 62, 0.6);
  border: 1px solid var(--border-color);
  border-radius: var(--card-radius);
  backdrop-filter: blur(10px);
  box-shadow: var(--card-shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-color);
  background: rgba(15, 52, 96, 0.3);
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.section-title {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid var(--border-color);
}

.layer-item {
  padding: 8px 10px;
  border-radius: 6px;
  margin-bottom: 4px;
  transition: background 0.2s;

  &:hover {
    background: rgba(68, 136, 170, 0.1);
  }
}

.layer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2px;
}

.layer-zone {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
}

.layer-height {
  font-family: 'Roboto Mono', monospace;
  font-size: 13px;
  color: #4488aa;
  font-weight: 600;
}

.layer-range {
  font-size: 11px;
  color: var(--text-muted);
  font-family: 'Roboto Mono', monospace;
}

.layer-temp {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}

.temp-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.temp-text {
  font-family: 'Roboto Mono', monospace;
  font-size: 12px;
  color: var(--text-secondary);
}

.struct-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 10px;
  border-radius: 6px;
  margin-bottom: 2px;

  &:hover {
    background: rgba(68, 136, 170, 0.1);
  }
}

.struct-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.struct-value {
  font-family: 'Roboto Mono', monospace;
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 600;
}
</style>
