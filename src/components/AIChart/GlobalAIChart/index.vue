<template>
  <div class="GlobalAIChart">
    <DraggableBubble :size="bubbleSize" @bubble-click="handleAIChartAction('show')">
      <i class="iconfont icon-AIduihua aiBtn" :style="{ fontSize: `${bubbleSize * 0.8}px` }"></i>
    </DraggableBubble>

    <template v-if="dialogProps.show">
      <AIChartDialog title="AI问答" @close="handleAIChartAction('close')" />
    </template>
  </div>
</template>
<script lang="ts" setup>
import AIChartDialog from '../AIChartDialog/index.vue'
import DraggableBubble from '@/components/DraggableBubble/index.vue'

const bubbleSize = 75

const dialogProps = ref<{
  show: boolean
}>({
  show: false
})

/**
 * @function
 * @desc ai对话操作
 */
const handleAIChartAction = (action: 'close' | 'show') => {
  if (action === 'close') {
    dialogProps.value.show = false
  } else if (action === 'show') {
    dialogProps.value.show = true
  }
}
</script>
<script lang="ts">
export default { name: 'GlobalAIChart' }
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
