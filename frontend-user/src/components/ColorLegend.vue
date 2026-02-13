<template>
  <div class="color-legend">
    <div class="legend-title">温度色标</div>
    <div class="legend-bar">
      <div class="gradient-bar"></div>
      <div class="legend-labels">
        <span
          v-for="stop in stops"
          :key="stop.temp"
          class="legend-label"
        >
          <span class="label-dot" :style="{ background: stop.color }"></span>
          <span class="label-temp">{{ stop.temp }}</span>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getColorLegendStops } from '../utils/temperatureField.js'

const stops = getColorLegendStops()
</script>

<style lang="scss" scoped>
.color-legend {
  position: absolute;
  bottom: 16px;
  left: 16px;
  background: rgba(13, 17, 23, 0.85);
  border: 1px solid var(--border-color);
  border-radius: var(--card-radius);
  padding: 12px 16px;
  backdrop-filter: blur(10px);
}

.legend-title {
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.gradient-bar {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: linear-gradient(90deg, #0066FF, #00CC66, #FFD700, #FF6B00, #FF2D00);
  margin-bottom: 8px;
}

.legend-labels {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.legend-label {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label-dot {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}

.label-temp {
  font-family: 'Roboto Mono', monospace;
  font-size: 11px;
  color: var(--text-secondary);
}
</style>
