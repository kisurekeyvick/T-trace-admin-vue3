<template>
  <div class="RightPanelFormItem">
    RightPanelCategoryForm
  </div>
</template>
<script lang="ts" setup>
/** 传递的参数 */
const props = defineProps<{
  showPanelName: string
}>();
</script>
<script lang="ts">
export default { name: 'RightPanelCategoryForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>