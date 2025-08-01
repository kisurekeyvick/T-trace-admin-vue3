<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="800"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="85px"
      v-loading="formProps.loading"
    >
      <el-row :gutter="24">
        <el-col :sm="8">
          <el-form-item label="周期:" prop="cycle">
            <span>第{{ record.cycle }}周期</span>
          </el-form-item>
        </el-col>
        <el-col :sm="8">
          <el-form-item label="任务频次:" prop="frequency">
            <span>第{{ record.frequency }}频次</span>
          </el-form-item>
        </el-col>
        <el-col :sm="8">
          <el-form-item label="测点名称:" prop="detectionName">
            <span>{{ record.detectionName }}</span>
          </el-form-item>
        </el-col>
        <el-col :sm="8">
          <el-form-item label="样品编号:" prop="detectionId">
            <span>{{ record.detectionSampleCode }}</span>
          </el-form-item>
        </el-col>
        <el-col :sm="8">
          <el-form-item 
            label="质控类型:" 
            prop="qualityControlSampleTypeId"
          >
            <el-select  
              v-model="formData.qualityControlSampleTypeId" 
              clearable placeholder="请选择"
              filterable
              :style="{ width: '350px' }" 
            >
              <el-option
                v-for="dict in aualityTypeOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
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
import * as QualityListApis from '@/api/qualityControl/qualityControlList/index';
import { Plus, EditPen, Delete } from '@element-plus/icons-vue';
import { cloneDeep, pick } from 'lodash-es';
import type { FormInstance, FormRules } from 'element-plus';
import type { IOptions, IFormData } from './config';
import { getInitFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  aualityTypeOptions: IOptions
}>();

const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  qualityControlSampleTypeId: [{  required: true, message: '请选择质控类型', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;

    const otherPayload = {
      ...pick(props.record, [
        'entrustContractId', 'detectionFactorIds',
        'sampleTypeId', 'detectionSampleCode',
        'detectionName', 'frequency', 'cycle',
        'attribute'
      ])
    }

    const useApiFunc = props.action === 'add' ? QualityListApis.batchCreateQualityControl([{
        ...otherPayload,
        ...formData,
      }]) : QualityListApis.updateQualityControl({
        ...otherPayload,
        ...formData,
        id: props.record.qualityId
      });

    useApiFunc.then(res => {
      if (res) {
        message.success('保存成功');
        emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  });
}

/**
 * @function
 * @desc 编辑下，初始化表单
 */
const initFormData = () => {
  if (props.action !== 'edit') {
    return;
  }

  const { qualityControlSampleTypeId } = props.record;
  Object.assign(formData, {
    qualityControlSampleTypeId
  });
}

onMounted(() => {
  initFormData();
})
</script>
<script lang="ts">
export default { name: 'QualityFormDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>