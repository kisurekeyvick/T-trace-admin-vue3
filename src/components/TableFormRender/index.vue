<template>
  <div class="TableForm">
    <BaseForm 
      :formJson="formJson"
      :value="formData.common"
    />

    <TableForm 
      :formJson="formJson"
      :value="formData.items"
      :canRelease="canRelease"
    />
  </div>
</template>
<script lang="ts" setup>
import BaseForm from './baseForm.vue';
import TableForm from './tableForm.vue';

/** 传递的参数 */
const props = defineProps<{
  formJson: string;
  formData: any
  canRelease: boolean
}>();

</script>
<script lang="ts">
export default { name: "TableForm" };
</script>
<style lang="scss">
@import url("./index.scss");
</style>
