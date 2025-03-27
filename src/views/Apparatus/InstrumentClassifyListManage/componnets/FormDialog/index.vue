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
      <el-form-item label="仪器分类:" prop="classify">
        <el-select v-model="formData.classify" clearable placeholder="请选择仪器分类">
          <el-option
            v-for="dict in classifyOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仪器标签:" prop="tags">
        <el-select 
          v-model="formData.tags" 
          filterable
          clearable 
          placeholder="请选择仪器标签">
          <el-option
            v-for="dict in tagsOptions"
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
  classifyOptions: any[]
  tagsOptions: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入仪器名称', trigger: 'blur' }],
  classify: [{  required: true, message: '请选择仪器类型', trigger: 'blur' }],
  tags: [{  required: true, message: '请选择仪器标签', trigger: 'blur' }],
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
export default { name: 'InstrumentClassifyFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>