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
    >
      <el-form-item label="仪器名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="100"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="仪器类型" prop="middleCategory">
        <el-select v-model="formData.middleCategory" clearable placeholder="请选择">
          <el-option
            v-for="dict in instrumentTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="型号" prop="modelNumber">
        <el-input 
          v-model="formData.modelNumber"
        />
      </el-form-item>
      <el-form-item label="项目性质:" prop="projectNature">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.projectNature"
        />
      </el-form-item>
      <el-form-item label="仪器状态:" prop="status">
        <el-select v-model="formData.status" clearable placeholder="请选择">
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
import * as apis from '@/api/apparatus/config/index';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { cloneDeep, omit, pick } from 'lodash-es';
import { ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { getAccessToken, getTenantId } from '@/utils/auth';
import type { UploadProps } from 'element-plus';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  instrumentTypeOptions: any[]
  statusOptions: any[]
}>();

const dialogVisible = ref(true);

/** 导入的地址 */
const importUrlPrefix = `${import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL}`;
const imageUrl = ref('');
const uploadRef = ref();
const uploadHeaders = ref({
  Authorization: 'Bearer ' + getAccessToken(),
  'tenant-id': getTenantId()
});
const fileUploading = ref<boolean>(false);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入', trigger: 'blur' }],
  status: [{  required: true, message: '请选择', trigger: 'blur' }],
  middleCategory: [{  required: true, message: '请选择', trigger: 'blur' }],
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
          'userCode', 'userName', ''
        ])
      };

      imageUrl.value = record.avatar;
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
    const useApiFunc = props.action === 'edit' ? apis.updateApparatus({
      id: props.record?.id,
      ...formData.value,
      largeCategory: 1
    }) : apis.createApparatus({
      ...formData.value,
      largeCategory: 1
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
export default { name: 'ApparatusFormDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>