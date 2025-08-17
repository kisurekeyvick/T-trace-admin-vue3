<template>
    <div class="SampleTemplateRender">
        <FormComponent 
            :formJson="formJson"
            :value="value"
            :canRelease="canRelease"
            ref="FormRef"
        />
    </div>
</template>
<script lang="ts" setup>
import { registerComponent } from '@/utils/routerHelper';
import { getTempFilePathByKey } from '../index';

/** 传递的参数 */
const props = defineProps<{
    value: any
    componentPath?: string
    formJson: string;
    canRelease: boolean
}>();

/** 异步组件 */
const FormComponent = ref<any>(null)

const FormRef = ref();

watch(() => props.componentPath, (key) => {
  if (key) {
    FormComponent.value = registerComponent(getTempFilePathByKey(key));
  }
}, { immediate: true })
</script>
<script lang="ts">
export default { name: "SampleTemplateRender" };
</script>