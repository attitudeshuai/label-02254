<template>
  <div class="panel temperature-panel">
    <div class="panel-header">
      <el-icon :size="16" color="#ff6b00"><Odometer /></el-icon>
      <span>温度监测</span>
    </div>
    <div class="panel-body">
      <div
        v-for="item in data"
        :key="item.id"
        class="temp-item"
      >
        <div class="temp-zone">
          <span class="zone-name">{{ item.zone }}</span>
          <span class="zone-name-en">{{ item.zoneEn }}</span>
        </div>
        <div class="temp-value" :style="{ color: getTempColor(item.temperature) }">
          {{ item.temperature }}°C
        </div>
        <div class="temp-bar-track">
          <div
            class="temp-bar-fill"
            :style="{
              width: getTempPercent(item.temperature) + '%',
              background: getTempGradient(item.temperature)
            }"
          ></div>
        </div>
        <div class="temp-meta">
          <span>{{ item.pressure }} atm</span>
          <span>{{ item.gasFlow }} m³/min</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Odometer } from '@element-plus/icons-vue'

defineProps({
  data: { type: Array, default: () => [] }
})

function getTempPercent(temp) {
  return Math.min(100, Math.max(5, ((temp - 200) / 1400) * 100))
}

function getTempColor(temp) {
  const t = (temp - 200) / 1400
  if (t > 0.75) return '#FF2D00'
  if (t > 0.5) return '#FF6B00'
  if (t > 0.35) return '#FFD700'
  if (t > 0.2) return '#00CC66'
  return '#0066FF'
}

function getTempGradient(temp) {
  const color = getTempColor(temp)
  return `linear-gradient(90deg, ${color}33, ${color})`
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
  padding: 8px;
}

.temp-item {
  padding: 10px 12px;
  border-radius: 6px;
  margin-bottom: 4px;
  transition: background 0.2s;

  &:hover {
    background: rgba(68, 136, 170, 0.1);
  }
}

.temp-zone {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
}

.zone-name {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
}

.zone-name-en {
  font-size: 11px;
  color: var(--text-muted);
}

.temp-value {
  font-family: 'Roboto Mono', monospace;
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 6px;
}

.temp-bar-track {
  height: 3px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 2px;
  margin-bottom: 6px;
  overflow: hidden;
}

.temp-bar-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.6s ease;
}

.temp-meta {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-muted);
  font-family: 'Roboto Mono', monospace;
}
</style>
