<template>
    <div class="SampleTemplateRender">
      <FormComponent 
        :activeTemplate="activeTemplate"
        :formJson="activeTemplate.schemaMeta"
        :value="value"
        :canRelease="canRelease"
        @change="handleFormChange"
        @release="handleRelease"
        ref="FormRef"
      />
    </div>
</template>
<script lang="ts" setup>
import { registerComponent } from '@/utils/routerHelper';
import type { ITemplateData } from '@/views/DataManage/DataSampleTemplatePrefabricate/index';
import { getTempFilePathByKey } from '../index';

/** 传递的参数 */
const props = defineProps<{
    value: {
        /** 普通表单数据 */
        common: any
        /** table list表单数据 */
        items: any
    }
    activeTemplate: ITemplateData
    canRelease: boolean
}>();

/** emit事件 */
const emit = defineEmits(['change', 'release']);

/** 异步组件 */
const FormComponent = ref<any>(null)

const FormRef = ref();

watch(() => props.activeTemplate, (activeTemplate: any) => {
  if (activeTemplate && activeTemplate.componentPath) {
    const { componentPath } = activeTemplate;
    FormComponent.value = registerComponent(getTempFilePathByKey(componentPath));
  }
}, { immediate: true })

/**
 * @function
 * @desc 表单发生变化
 */
const handleFormChange = (event: any) => {
  emit('change', event);
}

/**
 * @function
 * @desc 释放
 */
const handleRelease = (event: any) => {
  emit('release', event);
}

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = async () => {
  return await FormRef.value.onGetFormData();
}

defineExpose({
  'onGetFormData': onGetFormData
});
</script>
<script lang="ts">
export default { name: "SampleTemplateRender" };
</script>