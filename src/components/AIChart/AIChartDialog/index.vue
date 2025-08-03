<template>
  <Dialog
    v-model="dialogVisible"
    :title="title || 'AI助理'"
    width="600"
    :showClose="false"
    @close="cancel()"
  >
    <AIChartCore height="calc(100vh - 250px)" ref="AIChartCoreRef" layout="single" />
  </Dialog>
</template>
<script lang="ts" setup>
import AIChartCore from "../AIChartCore/index.vue";

/** 传递的参数 */
const props = defineProps<{
  title: string;
}>();

/** emit事件 */
const emit = defineEmits(["close"]);

const AIChartCoreRef = ref<any>(null);

const dialogVisible = ref(true);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit("close");
};
</script>
<script lang="ts">
export default { name: "AIChartDialog" };
</script>
<style lang="scss" scoped>
@import url("./index.scss");
</style>
