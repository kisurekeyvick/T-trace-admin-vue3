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
      v-loading="formProps.loading"
    >
      <template v-if="action === 'edit'">
        <el-form-item label="工号:" prop="code">
          <el-input 
            v-model="formData.code"
            :disabled="true"
            class="!w-350px"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
      </template>
      <el-form-item label="姓名:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="100"
          show-word-limit
          clearable
          class="!w-350px"
          placeholder="请输入姓名"
        />
      </el-form-item>
      <el-form-item label="账号:" prop="account">
        <el-input 
          v-model="formData.account"
          maxlength="100"
          show-word-limit
          clearable
          class="!w-350px"
          placeholder="请输入姓名"
        />
      </el-form-item>
      <el-form-item label="密码:" prop="password">
        <el-input 
          v-model="formData.password"
          maxlength="100"
          type="password"
          show-word-limit
          clearable
          class="!w-350px"
          placeholder="请输入密码"
          show-password
        />
      </el-form-item>
      <el-form-item label="角色:" prop="roleId">
        <el-select 
          v-model="formData.roleId" 
          class="!w-350px" clearable placeholder="请选择角色">
          <el-option
            v-for="dict in roleOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="资质:" prop="certification">
        <el-select 
          v-model="formData.certification" 
          class="!w-350px" 
          clearable 
          placeholder="请搜选资质"
          multiple
          filterable
          remote
          reserve-keyword
          :remote-method="remoteSearchCertification"
          :loading="certificationProps.loading"
        >
          <el-option
            v-for="dict in certificationProps.options"
            :key="dict.value"
            :label="dict.name"
            :value="dict.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="头像:" prop="avatar">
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
          :limit="1"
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
      <el-form-item label="手机号:" prop="phone">
        <el-input 
          v-model="formData.phone"
          clearable
          class="!w-350px"
          placeholder="请输入手机号"
        />
      </el-form-item>
      <el-form-item label="邮箱:" prop="email">
        <el-input 
          v-model="formData.email"
          clearable
          class="!w-350px"
          placeholder="请输入邮箱"
        />
      </el-form-item>
      <el-form-item label="状态:" prop="status">
        <el-select 
          v-model="formData.status" 
          class="!w-350px" clearable placeholder="请选择状态">
          <el-option
            v-for="dict in statusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <!-- <el-form-item label="人员资质:" prop="certification">
        <div class="certification-list">
          <div class="certification-add">
              <el-button @click="handleAddCertification">
                <Icon class="mr-5px" icon="ep:plus" />
                新增人员资质
              </el-button>
          </div>

          <template v-for="(certificationItem, index) in formData.certification" :key="certificationItem.key">
            <div class="certification-item">
              <div class="certification-item_infoItem">
                <span>资质：</span>
                <el-select 
                  v-model="certificationItem.name" 
                  class="!w-350px" clearable placeholder="请选择资质">
                  <el-option
                    v-for="dict in roleOptions"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </div>
              <div class="certification-item_infoItem">
                <span>资质证明：</span>
                <el-upload
                  class="certification-item_uploader avatar-uploader"
                  ref="uploadRef"
                  :action="importUrl"
                  v-model:file-list="certificationItem.fileList"
                  list-type="picture-card"
                  :headers="uploadHeaders"
                  :on-error="submitFormError"
                  :on-exceed="handleExceed"
                  :on-success="submitFormSuccess"
                  :before-upload="beforeAvatarUpload"
                  accept=".png, .jpg, .jpeg"
                >
                  <el-icon class="avatar-uploader-icon"><Plus /></el-icon>

                  <template #tip>
                    <div class="el-upload__tip download-tips">
                      <span>仅允许 png、jpg、jpeg 格式文件。</span>
                    </div>
                  </template>
                </el-upload>
              </div>
              <span class="certification-item_delete" @click="handleDeleteCertification(index)">
                <Icon class="mr-5px" icon="ep:delete" />
              </span>
            </div>
          </template>
        </div>
      </el-form-item> -->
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
import * as detectionFactorApis from '@/api/data/detectionFactor/index';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { cloneDeep, omit, pick } from 'lodash-es';
import { ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { getAccessToken, getTenantId } from '@/utils/auth';
import type { UploadProps } from 'element-plus';
import { formatAvatarUrl } from '@/utils/common';
import { buildCertificationItem, validatePhone
} from './config';
import type { ICertificationItem } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  roleOptions: any[]
  statusOptions: any[]
}>();

/** 资质参数 */
const certificationProps = ref<{
  options: any[]
  loading: boolean
}>({
  options: [],
  loading: false
});

const dialogVisible = ref(true);

/**
 * TODO: 导入链接 导入的地址
 */
 const importUrlPrefix = `${import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL}`;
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
  name: [{  required: true, message: '请输入员工姓名', trigger: 'blur' }],
  username: [{  required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{  required: true, message: '请输入密码', trigger: 'blur' }],
  roleId: [{  required: true, message: '请选择员工角色', trigger: 'blur' }],
  phone: [{  required: true, message: '请输入正确的手机号', trigger: 'blur', validator: validatePhone }],
  email: [{ type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur', }],
  status: [{  required: true, message: '请选择员工状态', trigger: 'blur' }],
  certification: [{  required: true, message: '请选择资质', trigger: 'blur' }],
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
          'code', 'name', 'phone', 'email', 'roleId', 'status',
          'certification'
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
 * @desc 搜索资质
 */
const remoteSearchCertification = (query: string) => {
  if (query) {
    certificationProps.value.loading = true;
    /**
     * TODO: 搜索检测因子
     */
    const payload = {
      name: query,
      pageNo: 1,
      pageSize: 50,
    };
    detectionFactorApis.getDetectionFactorList(payload).then(res => {
      const { list } = res;
      certificationProps.value.options = list;
    }).finally(() => {
      certificationProps.value.loading = false;
    });
  } else {
    certificationProps.value.options = [];
  }
}

/**
 * @function
 * @desc 添加资质
 */
const handleAddCertification = () => {
  formData.value.certification.unshift(buildCertificationItem());
}

/**
 * @function
 * @desc 删除资质
 */
const handleDeleteCertification = (index: number) => {
  formData.value.certification.splice(index, 1);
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
    const useApiFunc = props.action === 'edit' ? apis.updateStaff({
      id: props.record?.id,
      ...formData.value
    }) : apis.createStaff({
      ...omit(formData.value, ['code'])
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
export default { name: 'StaffFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>