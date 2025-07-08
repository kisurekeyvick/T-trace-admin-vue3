<template>
  <div class="ConfigPriceParamsForm" v-loading="loading">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :label-width="140"
    >
      <!-- <el-form-item label="人工差旅费(元):" prop="travelPrice">
        <el-input-number
          class="otheFormItemInputNumber"
          v-model="formData.travelPrice"
          :min="0"
          controls-position="right"
        />
      </el-form-item> -->
      <el-form-item label="专家评审费(元):" prop="expertReviewPrice">
        <el-input-number
          class="otheFormItemInputNumber"
          v-model="formData.expertReviewPrice"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="报告编制费(元):" prop="reportCompilationPrice">
        <el-input-number
          class="otheFormItemInputNumber"
          v-model="formData.reportCompilationPrice"
          :min="0"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="税收管理费(%):" prop="vat">
        <el-input-number
          class="otheFormItemInputNumber"
          v-model="formData.vat"
          :min="0"
          :step="0.01"
          :precision="2"
          controls-position="right"
        />
      </el-form-item>
    </el-form>

    <div class="operation-footer">
      <el-button @click="handleCancel">
        取消
      </el-button>

      <el-button type="primary" @click="handleSave">
        保存
      </el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/quotedPrice/config/index';
import { usePriceStore } from '@/store/modules/price';
import type { FormInstance, FormRules } from 'element-plus';
import type { IPositionFormData } from './config';
import { initFormData } from './config'
import { cloneDeep } from 'lodash-es';

/** 传递的参数 */
const props = defineProps<{
}>();

/** 消息 */
const message = useMessage();

/** 是否处于加载中 */
const loading = ref<boolean>(false);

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

    loading.value = true;
    const useApi = formData.id ? apis.updateQuotePriceConfig({
      ...formData
    }) : apis.createQuotePriceConfig({
      ...formData
    });

    useApi.then(res => {
      if (res) {
        message.success('保存成功');
      }
    }).finally(() => {
      loading.value = false;
    })
  });
}

const handleCancel = () => {
  loadFormDetail();
}

/**
 * @function
 * @desc 加载表单数据详情
 */
const loadFormDetail = () => {
  loading.value = true;
  apis.getQuotePriceDetail().then(res => {
    if (res) {
      Object.assign(formData, {
        ...res
      });
    }
  }).finally(() => {
    loading.value = false;
  });
}

onMounted(() => {
  loadFormDetail();
})
</script>
<script lang="ts">
export default { name: 'ConfigPriceParamsForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>