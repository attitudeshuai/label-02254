<template>
  <div ref="containerRef" class="furnace-3d-container"></div>
</template>

<script setup>
import { ref } from 'vue'
import { useFurnaceScene } from '../composables/useFurnaceScene.js'

const containerRef = ref(null)
const { setAutoRotate, resetCamera, updateTemperature } = useFurnaceScene(containerRef)

defineExpose({ setAutoRotate, resetCamera, updateTemperature })
</script>

<style lang="scss" scoped>
.furnace-3d-container {
  width: 100%;
  height: 100%;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }

  canvas {
    display: block;
  }
}
</style>
