<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="650"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="110px"
      v-loading="formProps.loading"
    >
      <el-form-item label="分析方法名称:" prop="name">
        <el-input 
          v-model="formData.name"
          clearable
          :rows="3"
          type="textarea"
          placeholder="请输入分析方法名称"
        />
      </el-form-item>

      <el-form-item label="是否在用:" prop="enable">
        <el-select 
          v-model="formData.enable" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in boolOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="计量认证:" prop="cma">
        <el-select 
          v-model="formData.cma" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in boolOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="实验室认可:" prop="laboratoryAccreditation">
        <el-select 
          v-model="formData.laboratoryAccreditation" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in boolOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="是否默认:" prop="defaultFlag">
        <el-select 
          v-model="formData.defaultFlag" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in boolOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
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
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/data/detectionMethod/index';
import type { IFormData } from './config';
import { getInitFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  boolOptions: any[]
}>();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入分析方法名称', trigger: 'blur' }], 
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record) => {
    if (record && props.action === 'edit') {
      //@ts-ignore
      formData.value = {
        ...record
      };
    }
}, { immediate: true })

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

    const useApiFunc = props.action === 'edit' ? apis.updateDetectionMethod({
      id: props.record?.id,
      ...formData.value,
    }) : apis.createDetectionMethod({
      ...formData.value,
    });

    useApiFunc.then(res => {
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
export default { name: 'DetectionMethodDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>