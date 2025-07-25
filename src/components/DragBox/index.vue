<template>
  <div
    class="draggable-item"
    :style="itemStyle"
    @mousedown="startDrag"
    @touchstart="startDrag"
  >
    <slot></slot>
  </div>
</template>
<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'

/** emit事件 */
const emit = defineEmits(['dragMove', 'dragComplete']);

const props = defineProps({
  initialX: {
    type: Number,
    default: 0
  },
  initialY: {
    type: Number,
    default: 0
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const x = ref(props.initialX)
const y = ref(props.initialY)
const isDragging = ref(false)
const startX = ref(0)
const startY = ref(0)

const itemStyle = ref({
  transform: `translate(${x.value}px, ${y.value}px)`,
  cursor: props.disabled ? 'default' : 'move',
  position: 'absolute',
  zIndex: isDragging.value ? 1000 : 'auto',
  userSelect: 'none'
})

const startDrag = (e) => {
  if (props.disabled) return
  
  isDragging.value = true
  // 获取初始位置
  if (e.type === 'mousedown') {
    startX.value = e.clientX - x.value
    startY.value = e.clientY - y.value
  } else if (e.type === 'touchstart') {
    startX.value = e.touches[0].clientX - x.value
    startY.value = e.touches[0].clientY - y.value
  }
  
  // 提升z-index
  itemStyle.value.zIndex = 1000
}

const onMove = (e) => {
  if (!isDragging.value) return

  emit('dragMove');
  
  if (e.type === 'mousemove') {
    x.value = e.clientX - startX.value
    y.value = e.clientY - startY.value
  } else if (e.type === 'touchmove') {
    x.value = e.touches[0].clientX - startX.value
    y.value = e.touches[0].clientY - startY.value
  }
  
  itemStyle.value.transform = `translate(${x.value}px, ${y.value}px)`
}

const stopDrag = () => {
  isDragging.value = false
  itemStyle.value.zIndex = 'auto'
  
  emit('dragComplete');
}

// 添加事件监听
onMounted(() => {
  window.addEventListener('mousemove', onMove)
  window.addEventListener('touchmove', onMove)
  window.addEventListener('mouseup', stopDrag)
  window.addEventListener('touchend', stopDrag)
})

// 移除事件监听
onUnmounted(() => {
  window.removeEventListener('mousemove', onMove)
  window.removeEventListener('touchmove', onMove)
  window.removeEventListener('mouseup', stopDrag)
  window.removeEventListener('touchend', stopDrag)
})
</script>
<script lang="ts">
export default { name: 'DragBox' };
</script>
<style scoped>
.draggable-item {
  transition: transform 0.1s ease;
  touch-action: none; /* 防止触摸默认行为 */
}
</style>