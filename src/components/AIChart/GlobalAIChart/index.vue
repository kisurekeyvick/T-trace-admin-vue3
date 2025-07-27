<template>
  <div class="GlobalAIChart">
    <DraggableBubble :size="75" @bubble-click="handleAIChartAction('show')">
      <div class="aiBtn-bg">
        <i class="iconfont icon-AIduihua" :style="{ fontSize: `70px` }"></i>
      </div>
    </DraggableBubble>

    <template v-if="dialogProps.show">
      <AIChartDialog title="AI问答" @close="handleAIChartAction('close')" />
    </template>
  </div>
</template>
<script lang="ts" setup>
import AIChartDialog from '../AIChartDialog/index.vue'
import DraggableBubble from '@/components/DraggableBubble/index.vue'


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
<style lang="scss">
@import url('./index.scss');
</style>
