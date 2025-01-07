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
      <el-form-item label="企业名称:" prop="companyName">
        <el-input 
          v-model="formData.companyName"
          maxlength="150"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="联系人" prop="contact">
        <el-input 
          v-model="formData.contact"
        />
      </el-form-item>
      <el-form-item label="联系电话" prop="phone">
        <el-input 
          v-model="formData.phone"
        />
      </el-form-item>
      <el-form-item label="地址" prop="address">
        <el-input 
          :rows="3"
          type="textarea"
          v-model="formData.address"
        />
      </el-form-item>
      <el-form-item label="采样点位" prop="samplePoint">
        <el-select v-model="formData.samplePoint" clearable placeholder="请选择">
          <el-option
            v-for="dict in samplePointOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="formData.type" clearable placeholder="请选择">
          <el-option
            v-for="dict in typeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="位置" prop="location">
        <el-input 
          :rows="3"
          type="textarea"
          v-model="formData.location"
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
import * as apis from '@/api/organization/staff/index';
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
  samplePointOptions: any[]
  typeOptions: any[]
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
  companyName: [{  required: true, message: '请输入', trigger: 'blur' }],
  contact: [{  required: true, message: '请输入', trigger: 'blur' }],
  phone: [{  required: true, message: '请输入', trigger: 'blur' }],
  address: [{  required: true, message: '请输入', trigger: 'blur' }],
  samplePoint: [{  required: true, message: '请选择', trigger: 'blur' }],
  type: [{  required: true, message: '请输入', trigger: 'blur' }],
  location: [{  required: true, message: '请输入', trigger: 'blur' }],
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
 * @desc 上传之前校验
 */
const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
  if (fileUploading.value) {
    ElMessage.error('文件正在上传中')
    return false;
  }

  // if (rawFile.type !== 'image/jpeg') {
  //   ElMessage.error('头像的格式必须为 JPG、PNG!')
  //   return false
  // } else 
  
  if (rawFile.size / 1024 / 1024 > 2) {
    ElMessage.error('头像大小不能超过 2MB!')
    return false
  }

  fileUploading.value = true;
  return true
}

/** 上传错误提示 */
const submitFormError = (): void => {
  message.error('上传失败，请您重新上传！');
  fileUploading.value = false;
}

/** 文件数超出提示 */
const handleExceed = (): void => {
  message.error('最多只能上传一个文件！');
  fileUploading.value = false;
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
    const useApiFunc = props.action === 'edit' ? apis.updateStaff({
      id: props.record?.id,
      ...formData.value
    }) : apis.createStaff({
      ...formData.value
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
export default { name: 'CustomFormDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>