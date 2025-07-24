<template>
  <div class="EntrustPreview">
    EntrustPreview
  </div>
</template>
<script lang="ts" setup>
const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  entrustRecord: any
  factorMethodList: any[]
  measurePointsList: any[]
}>();
</script>
<script lang="ts">
export default { name: 'EntrustPreview' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>