<template>
  <div class="control-bar">
    <div class="control-group">
      <el-button
        :type="isRotating ? 'primary' : 'default'"
        size="small"
        round
        @click="$emit('toggle-rotate')"
      >
        <el-icon><RefreshRight /></el-icon>
        <span>{{ isRotating ? '停止旋转' : '自动旋转' }}</span>
      </el-button>

      <el-button
        :type="isUpdating ? 'success' : 'default'"
        size="small"
        round
        @click="$emit('toggle-update')"
      >
        <el-icon><Timer /></el-icon>
        <span>{{ isUpdating ? '实时更新中' : '暂停更新' }}</span>
      </el-button>

      <el-button
        size="small"
        round
        @click="$emit('reset-camera')"
      >
        <el-icon><Aim /></el-icon>
        <span>重置视角</span>
      </el-button>
    </div>

    <div class="control-info">
      <span class="info-item">
        <span class="info-dot" :class="{ active: isUpdating }"></span>
        数据刷新: 3s
      </span>
      <span class="info-item">鼠标拖拽旋转 | 滚轮缩放</span>
    </div>
  </div>
</template>

<script setup>
import { RefreshRight, Timer, Aim } from '@element-plus/icons-vue'

defineProps({
  isRotating: Boolean,
  isUpdating: Boolean
})

defineEmits(['toggle-rotate', 'toggle-update', 'reset-camera'])
</script>

<style lang="scss" scoped>
.control-bar {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: rgba(22, 33, 62, 0.8);
  border-top: 1px solid var(--border-color);
  backdrop-filter: blur(10px);
  flex-shrink: 0;
}

.control-group {
  display: flex;
  gap: 8px;
}

.control-info {
  display: flex;
  align-items: center;
  gap: 24px;
}

.info-item {
  font-size: 12px;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 6px;
}

.info-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #666;
  transition: background 0.3s;

  &.active {
    background: #00cc66;
    box-shadow: 0 0 6px #00cc66;
    animation: pulse 2s infinite;
  }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
