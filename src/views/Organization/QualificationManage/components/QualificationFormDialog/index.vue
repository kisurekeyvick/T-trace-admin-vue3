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
      :label-width="90"
      v-loading="formProps.loading"
    >
      <el-form-item label="资质名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="100"
          show-word-limit
          clearable
          placeholder="请输入资质名称"
        />
      </el-form-item>
      <el-form-item label="资质说明:" prop="description">
        <el-input 
          v-model="formData.description"
          :rows="5"
          type="textarea"
          clearable
          placeholder="请输入资质说明"
        />
      </el-form-item>
      <el-form-item label="资质证明:" prop="pictures">
        <el-upload
          class="avatar-uploader"
          ref="uploadRef"
          :action="importUrl"
          :show-file-list="false"
          :auto-upload="false"
          :disabled="fileUploading"
          :headers="uploadHeaders"
          :on-error="submitFormError"
          :on-exceed="handleExceed"
          :on-success="submitFormSuccess"
          :limit="10"
          :before-upload="beforeAvatarUpload"
          accept=".png, .jpg, .jpeg"
        >
          <img v-if="imageUrl" :src="formatAvatarUrl(imageUrl)" class="avatar" />
          <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>

          <template #tip>
            <div class="el-upload__tip download-tips">
              <span>仅允许 png、jpg、jpeg 格式文件。</span>
            </div>
          </template>
        </el-upload>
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
import * as apis from '@/api/organization/qualification/index';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { cloneDeep, omit, pick } from 'lodash-es';
import { ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { getAccessToken, getTenantId } from '@/utils/auth';
import type { UploadProps } from 'element-plus';
import { formatAvatarUrl } from '@/utils/common';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  roleOptions: any[]
  statusOptions: any[]
}>();

const dialogVisible = ref(true);

/** 导入的地址 */
const importUrlPrefix = `${import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL}`;
/**
 * TODO: 导入链接
 */
const importUrl = ref<string>(`${importUrlPrefix}`);

const imageUrl = ref<string>(``);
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
  name: [{  required: true, message: '请输入资质名称', trigger: 'blur' }],
  description: [{  required: true, message: '请输入资质说明', trigger: 'blur' }],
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
          'code', 'name', 'phone', 'email', 'roleId', 'status'
        ]),
        
      };

      imageUrl.value = formatAvatarUrl(record.avatar);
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
    ElMessage.error('图片大小不能超过 2MB!')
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
  message.error('最多只能上传10个文件！');
  fileUploading.value = false;
}

const submitFormSuccess = () => {}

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
    const useApiFunc = props.action === 'edit' ? apis.updateQualification({
      id: props.record?.id,
      ...formData.value
    }) : apis.createQualification({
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
export default { name: 'QualificationFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>