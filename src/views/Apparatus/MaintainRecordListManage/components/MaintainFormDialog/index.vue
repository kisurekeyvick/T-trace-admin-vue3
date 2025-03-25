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
      :label-width="90"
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
      <el-form-item label="型号规格:" prop="specification">
        <el-input 
          v-model="formData.specification"
          maxlength="100"
          show-word-limit
          placeholder="请输入型号规格"
          clearable
        />
      </el-form-item>
      <el-form-item label="仪器编号:" prop="no">
        <el-input 
          v-model="formData.no"
          maxlength="100"
          show-word-limit
          placeholder="请输入仪器名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="保养时间:" prop="maintainTime">
        <el-date-picker
          v-model="formData.maintainTime"
          type="date"
          placeholder="请选择时间"
        />
      </el-form-item>
      <el-form-item label="保养内容:" prop="content">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.content"
          placeholder="请输入维修内容"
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
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/apparatus/classify/index';
import { getInitFormData } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入仪器名称', trigger: 'blur' }],
  specification: [{  required: true, message: '请输入型号规格', trigger: 'blur' }],
  no: [{  required: true, message: '请输入仪器编号', trigger: 'blur' }],
  maintainTime: [{  required: true, message: '请选择保养时间', trigger: 'blur' }],
  content: [{  required: true, message: '请输入保养内容', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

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
  formRef?.value?.validate().then(res => {
    emit('complete');
  })
}

onMounted(() => {

})
</script>
<script lang="ts">
export default { name: 'MaintainFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>