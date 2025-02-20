<template>
  <el-form
    ref="formRef"
    :model="formData"
    :rules="formRule"
    :label-width="120"
  >
    <el-form-item label="扫码类型:" prop="scanType">
      <el-select 
        v-model="formData.scanType"
        clearable 
        placeholder="请选择"
        :style="{ width: '350px' }"
      >
        <el-option
          v-for="dict in scanTypeOptions"
          :key="dict.value"
          :label="dict.label"
          :value="dict.value"
        />
      </el-select>
    </el-form-item> 

    <el-form-item label="">
      <el-button @click="reset()">重置</el-button>      
      <el-button
        type="primary" 
        @click="submit()">下一步</el-button>
    </el-form-item>
  </el-form>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { getInitFormData, getScanTypeOptions } from './config';
import type { IFormData } from './config';

/** emit事件 */
const emit = defineEmits(['submit']);

/** 扫码类型 */
const scanTypeOptions = getScanTypeOptions();

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  scanType: [{  required: true, message: '请选择扫码类型', trigger: 'blur' }],
});

/**
 * @function
 * @desc 重置表单
 */
const reset = () => {
  formRef.value?.resetFields();
}

/**
 * @function
 * @desc 数据提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    emit('submit', formData.value);
  });
}
</script>
<script lang="ts">
export default { name: 'ScanForm' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>