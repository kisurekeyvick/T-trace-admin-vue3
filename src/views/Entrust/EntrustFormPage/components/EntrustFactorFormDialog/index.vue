<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="950"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="90px"
      v-loading="formProps.loading"
    >
      <el-form-item 
        label="样品类别"
        prop="sampleTypeId"
      >
        <el-tree-select
          v-model="formData.sampleTypeId"
          :data="sampleTypeOptions"
          check-strictly
          :render-after-expand="false"
          style="width: 350px"
        />
      </el-form-item>

      <el-form-item label="分包状态:" prop="subcontractingStatus">
        <el-switch
          v-model="formData.subcontractingStatus"
          active-text="有"
          inactive-text="无"
        />
      </el-form-item>

      <template v-if="formData.subcontractingStatus">
        <el-form-item label="分包类型:" prop="subcontractingType">
          <el-select
            v-model="formData.subcontractingType" 
            multiple
            clearable placeholder="请选择">
            <el-option
              v-for="dict in subcontractingTypeOptions"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
      </template>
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
import * as apis from '@/api/entrust/entrustFactor/index';
import type { FormInstance, FormRules } from 'element-plus';
import type { IFormData, IOptions } from './config';
import { getInitFormData, getSubcontractingTypeOptions } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  sampleTypeOptions: IOptions
  entrustContractId: string
}>();

/** 分包类型 */
const subcontractingTypeOptions = ref<IOptions>(getSubcontractingTypeOptions());

/** 弹窗、表单 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  sampleTypeId: [{  required: true, message: '请选择样品类别', trigger: 'blur' }],
  subcontractingType: [{  required: true, message: '请选择分包类型', trigger: 'blur' }],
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

    const payload = {
      entrustContractId: props.entrustContractId
    };

    const useApi = props.action === 'add' ? apis.createEntrustFactor({
      ...payload,
    }) : apis.updateEntrustFactor({
      ...payload,
      id: props.record.id
    });

    useApi.then(res => {
      if (res) {
        message.success('保存成功');
        emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  })
}
</script>
<script lang="ts">
export default { name: 'EntrustFactorFormDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>