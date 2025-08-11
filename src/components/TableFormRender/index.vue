<template>
  <div class="TableForm">
    <BaseForm 
      :formJson="formJson"
      :value="formData.common"
      ref="BaseFormRef"
    />

    <TableForm 
      :formJson="formJson"
      :value="formData.items"
      :canRelease="canRelease"
      ref="TableFormRef"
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

const BaseFormRef = ref();
const TableFormRef = ref();

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = async () => {
  const baseFormData = await BaseFormRef.value.onGetFormData();
  const tableFormData = await TableFormRef.value.onGetFormData();
  const result = {
    common: baseFormData,
    items: tableFormData
  };

  return result;
}

defineExpose({
  'onGetFormData': onGetFormData
});
</script>
<script lang="ts">
export default { name: "TableForm" };
</script>
<style lang="scss">
@import url("./index.scss");
</style>
