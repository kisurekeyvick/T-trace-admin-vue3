<template>
  <div class="RefundForm">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :disabled="disable"
      label-width="100px"
    >
      <el-form-item label="发票编号:" prop="invoiceNo">
        <el-input
          v-model="formData.invoiceNo"
          placeholder="请输入发票编号"
          clearable
          class="!w-300px"
        />
      </el-form-item>
      <el-form-item label="开票时间:" prop="date">
        <el-date-picker
          v-model="formData.date"
          type="datetime"
          placeholder="请选择时间"
          format="YYYY-MM-DD HH:mm:ss"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
          class="!w-300px"
        />
      </el-form-item>
    </el-form>

    <div class="dialog-footer" v-if="!disable">
      <el-button type="primary" @click="submit()">提交登记</el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import type { FormInstance, FormRules } from 'element-plus';
import { omit } from 'lodash-es';

/** 传递的参数 */
const props = defineProps<{
  action: 'edit' | 'view'
}>();

const disable = props.action === 'view'; 

/** emit事件 */
const emit = defineEmits(['complete']);

const formRef = ref<FormInstance>();
const formData = ref<{ invoiceNo: string; date: any }>({
  invoiceNo: '',
  date: undefined
});
const formRule = reactive<FormRules<any>>({
  invoiceNo: [{  required: true, message: '请输入发票编号', trigger: 'blur' }], 
  date: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
});

/**
 * @desc 获取表单数据
 */
const onGetFormData = () => {
  return new Promise((resolve, reject) => {
    formRef?.value?.validate().then(() => {
      const { date } = formData.value;
      const payload = {
        ...omit(formData.value, ['date']),
        date: dayjs(date).valueOf()
      }

      resolve(payload);
    })
  })
}

/**
 * @desc 初始化表单数据
 */
const onInitFormData = (resData: any) => {
  formData.value = {
    ...resData
  };
}

const submit = async () => {
  const formDataValue = await onGetFormData();
  emit('complete', formDataValue);
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})
</script>
<script lang="ts">
export default { name: 'RefundForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
