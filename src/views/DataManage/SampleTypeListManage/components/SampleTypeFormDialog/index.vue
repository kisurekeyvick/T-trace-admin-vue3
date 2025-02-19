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
      <template v-if="parentName">
        <el-form-item label="父级种类:">
          <span>{{ parentName }}</span>
        </el-form-item>
      </template>

      <el-form-item label="种类:" prop="name">
        <el-input 
          v-model="formData.name"
          clearable
          placeholder="请输入种类名称"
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
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import * as apis from '@/api/data/sampleType/index';
import { pick, omit } from 'lodash';
import type { IFormData } from './config';
import { getInitFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  parentName: string
}>();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入种类名称', trigger: 'blur' }], 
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
          'name'
        ])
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

    const useApiFunc = props.action === 'edit' ? apis.updateSampleType({
      id: props.record?.id,
      ...formData.value,
    }) : apis.createSampleType({
      ...formData.value,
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
  })
}
</script>
<script lang="ts">
export default { name: 'SampleTypeFormDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>