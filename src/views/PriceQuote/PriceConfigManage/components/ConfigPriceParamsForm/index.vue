<template>
  <div class="ConfigPriceParamsForm">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :label-width="140"
    >
      <el-form-item label="检测费:" prop="testingCost">
        <el-input-number
          class="otheFormItemInputNumber"
          v-model="formData.testingCost"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="人工差旅费:" prop="laborTravel">
        <el-input-number
          class="otheFormItemInputNumber"
          v-model="formData.laborTravel"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="专家评审费:" prop="expertReviewCost">
        <el-input-number
          class="otheFormItemInputNumber"
          v-model="formData.expertReviewCost"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="报告编制费:" prop="reportPreparationCost">
        <el-input-number
          class="otheFormItemInputNumber"
          v-model="formData.reportPreparationCost"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="税收管理费（6%）:" prop="taxAdministrationCost">
        <el-input-number
          class="otheFormItemInputNumber"
          v-model="formData.taxAdministrationCost"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
    </el-form>

    <div class="operation-footer">
      <el-button type="primary"  @click="handleSave">
        保存
      </el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { usePriceStore } from '@/store/modules/price';
import type { FormInstance, FormRules } from 'element-plus';
import type { IPositionFormData } from './config';
import { initFormData } from './config'
import { cloneDeep } from 'lodash-es';

/** 传递的参数 */
const props = defineProps<{
}>();

const message = useMessage();

/** 表单数据 */
const formRef = ref<FormInstance>();
const formRule = reactive<FormRules<any>>({
});
const formData = reactive<IPositionFormData>({
  ...initFormData()
});


/**
 * @function
 * @desc 添加点位
 */
const handleSave = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    /**
     * TODO: 接口调用
     */

    /** 表单数据重置 */
    message.success('新增成功');
    formRef.value?.resetFields();
  });
}
</script>
<script lang="ts">
export default { name: 'ConfigPriceParamsForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>