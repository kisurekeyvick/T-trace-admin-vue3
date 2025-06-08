<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="handleCancel()"
  >
    <div class="file-import">
      <div class="content">
        <el-upload
          ref="uploadRef"
          v-model:file-list="fileList"
          :action="importUrl"
          :data="uploadProps.data"
          :auto-upload="false"
          :disabled="formLoading"
          :headers="uploadHeaders"
          :limit="limit"
          :on-error="submitFormError"
          :on-exceed="handleExceed"
          :on-success="submitFormSuccess"
          drag
          :accept="accept"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <template #tip>
            <div class="el-upload__tip download-tips">
              <span>{{ tip }}</span>
              <template v-if="showTemplateLink">
                <el-link
                  :underline="false"
                  style="font-size: 12px; vertical-align: baseline"
                  type="primary"
                  @click="handleLoadTemplate"
                >
                  下载模板
                </el-link>
              </template>
            </div>
          </template>
        </el-upload>
      </div>
    </div>

    <template #footer>
      <el-button @click="handleCancel()">取 消</el-button>
      <el-button :disabled="formLoading" type="primary" @click="submitForm()">确 定</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { markRaw } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus';
import download from '@/utils/download';
import * as apis from '@/api/contract/contractList/index';
import { getAccessToken, getTenantId } from '@/utils/auth';
import { config } from '@/config/axios/config';

const message = useMessage();

/** 传递的参数 */
// const props = defineProps<{
//   title: string
//   importUrl: string
//   showTemplateLink: boolean
//   [key: string]: any
// }>({
//   title: '',
//   importUrl: '',
//   showTemplateLink: false
// });
const props = defineProps({
  title: {
    type: String,
    default: () => ''
  },
  importUrl: {
    type: String,
    default: () => ''
  },
  showTemplateLink: {
    type: Boolean,
    default: () => false
  },
  tip: {
    type: String,
    default: () => '仅允许导入 xlsx 格式文件。'
  },
  accept: {
    type: String,
    default: () => '.xlsx'
    //'.xlsx,.doc,.txt,.docx,.pdf'
  },
  limit: {
    type: Number,
    default: () => 1
  }
})


/** 导入的地址 */
const importUrlPrefix = `${config.base_url}`;

/** 上传配置信息 */
const dialogVisible = ref(true);
const formLoading = ref(false) // 表单的加载中
const uploadRef = ref();
const fileList = ref([])
const uploadProps = ref<{
  data: any
}>({
  data: {}
})
const importUrl = ref<string>(`${importUrlPrefix}/${props.importUrl}`);
const uploadHeaders = ref({
  Authorization: 'Bearer ' + getAccessToken(),
  'tenant-id': getTenantId()
})

/** emit事件 */
const emit = defineEmits(['close', 'complete', 'download']);

const activeStep = ref<number>(0);


/**
 * @function
 * @desc 下载模版
 */
const handleLoadTemplate = () => {
  emit('download', {
    download
  });
};

/** 上传错误提示 */
const submitFormError = (): void => {
  debugger
  message.error('上传失败，请您重新上传！')
  formLoading.value = false
}

/** 文件数超出提示 */
const handleExceed = (): void => {
  message.error('最多只能上传一个文件！')
}

/**
 * @function
 * @desc 文件上传成功
 */
const submitFormSuccess = (response: any) => {
  if (response.code !== 0) {
    ElMessageBox({
      title: '提示',
      message: h('div', null, [
        h('p', response.msg)
      ]),
    }).finally(() => {
      formLoading.value = false;
    });
    return
  }

  message.alert('上传成功');
  formLoading.value = false;
  dialogVisible.value = false;
  emit('complete');
}

/**
 * @desc 取消上传
 */
const handleCancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 提交表单
 */
const submitForm = async () => {
  if (fileList.value.length === 0) {
    message.warning('请选择合同文件进行上传');
    return;
  }

  uploadRef.value!.submit();
}

</script>
<script lang="ts">
export default { name: 'CustomUploadFile' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>