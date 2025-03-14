<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
      :label-width="120"
    >
      <el-form-item label="因子名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="150"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="分类:" prop="category">
        <el-tree-select
          v-model="formData.category"
          :data="categoryOptions"
          :render-after-expand="false"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="关联介质:" prop="mediums">
        <el-select v-model="formData.mediums" clearable placeholder="请选择">
          <el-option
            v-for="dict in mediumOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="关联采样仪类型:" prop="instrumentMiddleCategories">
        <el-select v-model="formData.instrumentMiddleCategories" 
          multiple
          clearable placeholder="请选择">
          <el-option
            v-for="dict in instrumentTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <!-- TODO: :required="true"  -->
      <!-- <el-form-item label="填报表单:" prop="formJson" class="formJsonItemControl">
        <el-input v-model="formData.formJson" class="hiddenInput" />

        <div class="formJsonBox">
          <template v-if="formData.formJson">
            <span class="formJsonBox-name">
              {{ formData.formJson.name }}

              <span @click="handleClearFormJson">
                <el-icon><Delete /></el-icon>
              </span>
            </span>
          </template>
          <template v-else>
            <span @click="handleShowFormJsonList">
              <el-button type="info" :icon="Plus" circle />
            </span>
          </template>
        </div>
      </el-form-item> -->
      <el-form-item label="采样时长(分钟):" prop="duration">
        <el-input-number
            v-model="formData.duration"
            :min="1"
            controls-position="right"
          />
      </el-form-item>
      <el-form-item label="备注:" prop="remark">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.remark"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/data/detectionFactor/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { ElMessage } from 'element-plus';
import { Plus, Delete } from '@element-plus/icons-vue';
import type { UploadProps } from 'element-plus';
import { pick, omit } from 'lodash';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  mediumOptions: any[]
  instrumentTypeOptions: any[]
  categoryOptions: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入', trigger: 'blur' }],
  mediums: [{  required: true, message: '请选择', trigger: 'blur' }],
  // formJson: [{  required: true, message: '请选择填报表单', trigger: 'change' }],
  // instrumentMiddleCategories: [{  required: true, message: '请选择', trigger: 'blur' }],
  duration: [{  required: true, message: '请输入', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record) => {
    if (record) {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name', 'mediums', 'duration', 'remark', 'instrumentMiddleCategories'
        ])
      };
    }
}, { immediate: true })

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 弹窗选择填报表单
 */
const handleShowFormJsonList = () => {

}

/**
 * @function
 * @desc 关闭选择填报表单
 */
const handleCloseFormJson = () => {

}

/**
 * @function
 * @desc 完成弹窗选择填报表单
 */
const handleCompleteFormJson = () => {

}

/**
 * @function
 * @desc 重置选择的表单配置
 */
const handleClearFormJson = () => {
  formData.value.formJson = null
}

/**
 * @function
 * @desc 表单提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;
    const { instrumentMiddleCategories } = formData.value;
    const instrumentMiddleCategoriesStr = (instrumentMiddleCategories || []).join(',');
    const useApiFunc = props.action === 'edit' ? apis.updateDetectionFactor({
      id: props.record?.id,
      ...omit(formData.value, ['formJson', 'instrumentMiddleCategories']),
      instrumentMiddleCategories: instrumentMiddleCategoriesStr
      // ...formData.value
    }) : apis.createDetectionFactor({
      ...omit(formData.value, ['formJson']),
      instrumentMiddleCategories: instrumentMiddleCategoriesStr
      // ...formData.value
    });

    useApiFunc.then(res => {
      if (res) {
          ElMessage({
              message: '保存成功',
              type: 'success',
          });

          emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  });
}

// const loadDictData = () => {
//   const instrumentPayload = {
//     dictType: 'detection_instrument_type',
//     pageNo: 1,
//     pageSize: 50
//   };
//   DictDataApi.getDictDataPage(instrumentPayload).then(res => {
//     const { list } = res;
//     instrumentTypeOptions.value = list;
//   });

//   const mediumPayload = {
//     dictType: 'medium',
//     pageNo: 1,
//     pageSize: 50
//   };
//   DictDataApi.getDictDataPage(mediumPayload).then(res => {
//     const { list } = res;
//     mediumOptions.value = list;
//   });
// }

onMounted(() => {
  // loadDictData();
})
</script>
<script lang="ts">
export default { name: 'DetectionFactorFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>