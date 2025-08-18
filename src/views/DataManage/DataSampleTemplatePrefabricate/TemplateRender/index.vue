<template>
    <div class="SampleTemplateRender">
        <FormComponent 
            :formJson="schemaMeta"
            :value="value"
            :canRelease="canRelease"
            @change="handleFormChange"
            ref="FormRef"
        />
    </div>
</template>
<script lang="ts" setup>
import { registerComponent } from '@/utils/routerHelper';
import { getTempFilePathByKey } from '../index';

/** 传递的参数 */
const props = defineProps<{
    value: {
        /** 普通表单数据 */
        common: any
        /** table list表单数据 */
        items: any
    }
    componentPath?: string
    schemaMeta: string;
    canRelease: boolean
}>();

/** emit事件 */
const emit = defineEmits(['change']);

/** 异步组件 */
const FormComponent = ref<any>(null)

const FormRef = ref();

watch(() => props.componentPath, (key) => {
  if (key) {
    FormComponent.value = registerComponent(getTempFilePathByKey(key));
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