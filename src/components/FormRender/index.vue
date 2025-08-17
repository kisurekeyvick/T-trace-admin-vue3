<template>
  <div class="TableForm">
    <template v-if="componentPath">
      <FormComponent 
        :value="formData.common"
        ref="BaseFormRef"
      />
    </template>
    <template v-else>
      <BaseForm 
        :formJson="formJson"
        :value="formData.common"
        ref="BaseFormRef"
      />
    </template>

    <TableForm 
      :formJson="formJson"
      :value="formData.items"
      :canRelease="canRelease"
      ref="TableFormRef"
    />
  </div>
</template>
<script lang="ts" setup>
import { registerComponent } from '@/utils/routerHelper'
import BaseForm from './baseForm.vue';
import TableForm from './tableForm.vue';

/** 传递的参数 */
const props = defineProps<{
  componentPath?: string
  formJson: string;
  formData: any
  canRelease: boolean
}>();

/** 异步组件 */
const FormComponent = ref<any>(null)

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

watch(() => props.componentPath, (componentPath) => {
  if (componentPath) {
    FormComponent.value = registerComponent(componentPath);
  }
}, { immediate: true })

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
