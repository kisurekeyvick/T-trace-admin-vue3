<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title || 'AI对话'" 
    width="1200"
    @close="cancel()"
  >
    <AIChartCore 
      height="calc(100vh - 200px)"
      ref="AIChartCoreRef"
    />

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">关闭</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import AIChartCore from '../AIChartCore/index.vue';

/** 传递的参数 */
const props = defineProps<{
  title: string
}>();

/** emit事件 */
const emit = defineEmits(['close']);

const AIChartCoreRef = ref<any>(null);

const dialogVisible = ref(true);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}
</script>
<script lang="ts">
export default { name: 'AIChartDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>