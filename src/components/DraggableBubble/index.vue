<script setup lang="ts">
import { DragBubble } from './drag'

interface Props {
  /**
   * 气泡的直径，单位为像素
   * 默认 64
   */
  size?: number
}

const props = withDefaults(defineProps<Props>(), {
  size: 64
})

const emits = defineEmits(['bubble-click'])

const indicatorSize = 8
const bubbleId = `bubbleId${Math.random().toString(36).substring(2, 9)}`

const dragBubble = DragBubble(`#${bubbleId}`, {
  indicatorSize
})

function handleClick() {
  // 当非拖动状态时，点击触发 bubbleClick 事件
  if (dragBubble.getClickStatus()) {
    emits('bubble-click')
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      :id="bubbleId"
      class="bubble-container shadow-lg fixed z-[2147483647] right-0 top-[80%] border rounded-full flex items-center justify-center"
      :style="{ width: `${props.size}px`, height: `${props.size}px` }"
      @click="handleClick"
    >
      <div
        v-if="dragBubble.shadowDirection.value === 'top'"
        :style="{ width: `${indicatorSize}px`, height: `${indicatorSize}px` }"
        class="bubble-top bg-gray-300 rounded-[2px] absolute -top-[12px] left-1/2 transform -translate-x-1/2"
      ></div>
      <div
        v-if="dragBubble.shadowDirection.value === 'left'"
        :style="{ width: `${indicatorSize}px`, height: `${indicatorSize}px` }"
        class="bubble-left bg-gray-300 rounded-[2px] absolute -left-[12px] top-1/2 transform -translate-y-1/2"
      ></div>
      <div
        v-if="dragBubble.shadowDirection.value === 'right'"
        :style="{ width: `${indicatorSize}px`, height: `${indicatorSize}px` }"
        class="bubble-right bg-gray-300 rounded-[2px] absolute -right-[12px] top-1/2 transform -translate-y-1/2"
      ></div>
      <div
        v-if="dragBubble.shadowDirection.value === 'bottom'"
        :style="{ width: `${indicatorSize}px`, height: `${indicatorSize}px` }"
        class="bubble-bottom w-[12px] h-[12px] bg-gray-300 rounded-[2px] absolute -bottom-[12px] left-1/2 transform -translate-x-1/2"
      ></div>
      <slot></slot>
    </div>
  </Teleport>
</template>
<script lang="ts">
export default { name: 'DraggableBubble' }
</script>
<style scoped>
.bubble-container > ::v-deep(*) {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
