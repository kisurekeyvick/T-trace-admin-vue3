<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="700"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
      :label-width="130"
    >
      <el-form-item label="公章名称:" prop="name">
        <el-input 
          v-model="formData.name"
          placeholder="请输入公章名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="图片上传:" prop="sealUrl">
        <UploadImg 
          v-model="formData.sealUrl" 
          :limit="1"
        /> 
      </el-form-item>
      <el-form-item label="归属部门:" prop="deptIds">
        <el-tree-select
          v-model="formData.deptIds"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          filterable
          multiple
          node-key="id"
          placeholder="请选择归属部门"
        />
      </el-form-item>
      <el-form-item label="备注:" prop="description">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.description"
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
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import * as apis from '@/api/data/dataSeal/index';
import { defaultProps } from '@/utils/tree'
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import { getInitFormData } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  deptList: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入公章名称', trigger: 'blur' }],
  sealUrl: [{  required: true, message: '请上传公章图片', trigger: 'blur' }],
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
 * @desc 加载详情
 */
const loadDetail = () => {
  if (props.action === 'add') {
    return;
  }

  const { id } = props.record;
  apis.getDataSealList({ id }).then(res => {
    if (res) {
      debugger
      // formData.value = {

      // };
    }
  });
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
    debugger 
    const payload = {
      ...pick(formData.value, ['name', 'remark', 'deptIds']),
    };

    const useApiFunc = props.action === 'edit' ? apis.updateDataSeal({
      id: props.record?.id,
      ...payload,
    }) : apis.createDataSeal({
      ...payload,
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

onMounted(() => {
  loadDetail();
})
</script>
<script lang="ts">
export default { name: 'SealFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>