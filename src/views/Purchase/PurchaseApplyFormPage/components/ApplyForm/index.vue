<template>
  <div
    class="ApplyForm" 
    :class="[
      inBpmnView ? 'inBpmnView' : 'baseForm'
    ]"
  >
    <p class="ApplyForm-title" v-if="title">
      {{ title }}
    </p>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      :disabled="readable"
      label-width="120px"
    >
      <el-form-item label="物资类型" prop="materialType">
        <el-select 
          v-model="formData.materialType" 
          placeholder="请选择物资类型"
          clearable
        >
          <el-option
            v-for="dict in materialTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="申请事由" prop="applyReason">
        <el-input 
          v-model="formData.applyReason" 
          placeholder="请输入申请事由" 
          :rows="5"
          type="textarea"
          clearable
          maxlength="300"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="期望交付时间" prop="expectedDeliveryTime">
        <el-date-picker
          v-model="formData.expectedDeliveryTime"
          placeholder="选择期望交付时间"
          type="date"
          class="!w-240px"
        />
      </el-form-item>
    </el-form>
  </div>
</template>
<script setup lang="ts">
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
  inBpmnView: boolean
}>()

const formData = ref<any>({
  materialType: undefined,
  applyReason: '',
  expectedDeliveryTime: undefined
});
const formRules = reactive({
  expectedDeliveryTime: [{ required: true, message: '请选择期望交付时间', trigger: 'blur' }],
});
const formRef = ref();

/** 物资类型 */
const materialTypeOptions = ref<any>(getStrDictOptions(DICT_TYPE.Instrument_Classification));

/**
 * @function
 * @desc 获取表单数据
 */
 const onGetFormData = async () => {
  return new Promise((resolve, reject) => {
    formRef.value.validate().then(res => {
      

      resolve({});
    })
  });
}

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = async (resData: any) => {
  formData.value = {
    
  };
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})
</script>
<script lang="ts">
export default { name: 'ApplyForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>