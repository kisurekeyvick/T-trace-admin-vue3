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
      :label-width="130"
      v-loading="formProps.loading"
    >
      <el-form-item label="仪器名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="100"
          show-word-limit
          placeholder="请输入仪器名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="校准仪类型:" prop="middleCategory">
        <el-select v-model="formData.middleCategory" clearable placeholder="请选择校准仪类型">
          <el-option
            v-for="dict in calibratorTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仪器型号:" prop="modelNumber">
        <el-input 
          v-model="formData.modelNumber"
          placeholder="请输入型号"
        />
      </el-form-item>
      <el-form-item label="项目性质:" prop="projectNature">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.projectNature"
          placeholder="请输入项目性质"
          clearable
        />
      </el-form-item>
      <el-form-item label="强制出库前校准:" prop="forceOutboundCalibration">
        <el-switch 
          size="large"
          v-model="formData.forceOutboundCalibration" 
          inline-prompt
          active-text="需要校准"
          inactive-text="不需要校准"  
        />
      </el-form-item>
      <el-form-item label="关联采样仪类型:" prop="calibrationInstrumentIds">
        <el-select v-model="formData.calibrationInstrumentIds" clearable placeholder="请选择关联采样仪类型">
          <el-option
            v-for="dict in instrumentTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仪器状态:" prop="status">
        <el-select v-model="formData.status" clearable placeholder="请选择仪器状态">
          <el-option
            v-for="dict in statusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="备注:" prop="remark">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.remark"
          placeholder="请输入备注"
          clearable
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
import * as apis from '@/api/apparatus/calibrator/index';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import type { IOptions } from '@/views/Apparatus/CalibratorListManage/config';
import { cloneDeep, omit, pick } from 'lodash-es';
import { ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  calibratorTypeOptions: any[]
  instrumentTypeOptions: IOptions[]
  statusOptions: IOptions[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入仪器名称', trigger: 'blur' }],
  middleCategory: [{  required: true, message: '请选择校准仪类型', trigger: 'blur' }],
  status: [{  required: true, message: '请选择仪器状态', trigger: 'blur' }],
  calibrationInstrumentIds: [{  required: true, message: '请选择关联采样仪类型', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record: any) => {
    if (record) {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name', 'middleCategory', 'modelNumber', 'projectNature',
          'calibrationInstrumentIds', 'status', 'remark',
        ]),
        forceOutboundCalibration: record.forceOutboundCalibration === 1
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
 * @desc 表单提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;
    const { forceOutboundCalibration } = formData.value;
    const useApiFunc = props.action === 'edit' ? apis.updateCalibrator({
      id: props.record?.id,
      ...formData.value,
      forceOutboundCalibration: forceOutboundCalibration ? 1 : 0,
      largeCategory: 2
    }) : apis.createCalibrator({
      ...formData.value,
      forceOutboundCalibration: forceOutboundCalibration ? 1 : 0,
      largeCategory: 2,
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

onMounted(() => {

})
</script>
<script lang="ts">
export default { name: 'CalibratorFormDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>