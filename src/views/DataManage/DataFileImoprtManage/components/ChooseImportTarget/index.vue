<template>
  <div class="container">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="150px"
    >
      <el-form-item label="选择导入目标" prop="source">
        <el-select 
          v-model="formData.source"  
          clearable 
          filterable
          placeholder="请选择来源"
          :style="{width: '350px'}"
        >
          <el-option
            v-for="dict in sourceOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <div class="footer">
      <el-button type="primary" @click="nextStep">下一步</el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus';
import type { ImoprtSourceOptionsType } from '@/views/DataManage/DataFileImoprtManage/config';

/** 传递的参数 */
const props = defineProps<{
  sourceOptions: ImoprtSourceOptionsType[]
}>();

/** emit事件 */
const emit = defineEmits(['close', 'change', 'next']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<{
  source: string
}>({ source: '' });
const formRule = reactive<FormRules<any>>({
  source: [{  required: true, message: '请选择导入目标', trigger: 'blur' }],
});

/**
 * @function
 * @desc 下一步
 */
const nextStep = () => {
  formRef.value?.validate().then(() => {
    const selectOption = props.sourceOptions.find(option => option.value === formData.value.source)
    emit('next', selectOption);
  });
}
</script>
<script lang="ts">
export default { name: 'ChooseImportTarget' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>