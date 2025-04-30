<template>
  <div>
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="85px"
      v-loading="formProps.loading"
    >
      <el-form-item label="样品编号:" prop="sampleCode">
        <el-input 
          v-model="formData.sampleCode"
          clearable
          placeholder="扫描条码"
          class="!w-300px"
          @keydown="debounceKeydown"
        /> 
      </el-form-item>
    </el-form>

    <div class="form-btnList">
      <el-button type="primary" @click="handleNext">下一步</el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { debounce } from "lodash-es";
import type { FormInstance, FormRules } from 'element-plus';

const formRef = ref<FormInstance>();
const formData = reactive<any>({
  sampleCode: '',
});
const formRule = reactive<FormRules<any>>({});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** emit事件 */
const emit = defineEmits(['pre', 'next']);

const debounceKeydown = debounce((e) => {
  const value = e.target.value;
  formData.sampleCode = value;
}, 100);

const handleNext = () => {
  emit('next');
}

onMounted(() => {
})
</script>
<script lang="ts">
export default { name: 'ScanSampleCode' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>