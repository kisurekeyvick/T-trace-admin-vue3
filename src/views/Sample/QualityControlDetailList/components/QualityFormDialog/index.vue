<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="850"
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
        <el-col :sm="12">
          <el-form-item label="周期:" prop="cycle">
            <span>第{{ record.cycle }}周期</span>
          </el-form-item>
        </el-col>
        <el-col :sm="12">
          <el-form-item label="任务频次:" prop="frequency">
            <span>第{{ record.frequency }}频次</span>
          </el-form-item>
        </el-col>
        <el-col :sm="12">
          <el-form-item label="测点名称:" prop="detectionName">
            <span>{{ record.detectionName }}</span>
          </el-form-item>
        </el-col>
        <el-col :sm="12">
          <el-form-item label="样品编号:" prop="detectionId">
            <span>{{ record.detectionSampleCode }}</span>
          </el-form-item>
        </el-col>
        <el-col :sm="12">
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
        <el-col :sm="12">
          <el-form-item 
            label="检测因子:" 
            prop="detectionFactorIds"
          >
            <el-select  
              v-model="formData.detectionFactorIds" 
              clearable placeholder="请选择"
              multiple
            >
              <el-option
                v-for="dict in factorOptions"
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
import * as EntrustSampleApis from '@/api/entrust/entrustSample/index';
import * as QualityListApis from '@/api/qualityControl/qualityControlList/index';
import { Plus, EditPen, Delete } from '@element-plus/icons-vue';
import { cloneDeep, omit, pick } from 'lodash-es';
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
  detectionFactorIds: [{  required: true, message: '请选择检测因子', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** 因子选项 */
const factorOptions = ref<Array<{ label: string; value: string }>>([]);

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

    const { detectionFactorIds } = formData;
    const finalDetectionFactorIds = detectionFactorIds.join(',');
    const otherPayload = {
      ...pick(props.record, [
        'entrustContractId',
        'sampleTypeId', 'detectionSampleCode',
        'detectionName', 'frequency', 'cycle',
        'attribute'
      ]),
      detectionFactorIds: finalDetectionFactorIds
    };
    
    const useApiFunc = props.action === 'add' ? QualityListApis.batchCreateQualityControl([{
      ...otherPayload,
      ...omit(formData, ['detectionFactorIds']),
    }]) : QualityListApis.updateQualityControl({
      ...otherPayload,
      ...omit(formData, ['detectionFactorIds']),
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
 * @desc 更新检测因子选项
 */
const upateFactorOptions = () => {
  if (props.action === 'add') {
    /** 新增 */
    factorOptions.value = props.record.products.map(item => {
      const { detectionFactors } = item;
      const { detectionName, id } = detectionFactors[0];
      return {
        label: detectionName, value: Number(id)
      }
    });

    console.log('factorOptions.value', factorOptions.value)
  } else {
    /** 编辑 */
    /** TODO: 等待接口联调，获取products */
    // const { originSampleCode } = props.record
    // EntrustSampleApis.getEntrustSampleDetail()
  }
}

/**
 * @function
 * @desc 编辑下，初始化表单
 */
const initFormData = () => {
  /** 更新因子选项 */
  upateFactorOptions();

  const { qualityControlSampleTypeId, detectionFactorIds } = props.record;
  const formDataDetectionFactorIds = (detectionFactorIds || '').split(',').map(i => Number(i));

  if (props.action !== 'edit') {
    Object.assign(formData, {
      detectionFactorIds: formDataDetectionFactorIds
    });
  } else {
    Object.assign(formData, {
      qualityControlSampleTypeId,
      detectionFactorIds: formDataDetectionFactorIds
    });
  }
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