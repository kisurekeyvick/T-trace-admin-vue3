<template>
  <div class="container">
    <slot name="header"></slot>

    <template v-if="taskInfo.taskId && taskInfo.isComplete">
      <el-alert 
        type="warning"
        show-icon
        title=""
        :closable="false"
      >
        <div class="taskInfo">
          <div class="taskInfo-blockItem title">上传结果如下：</div>
          <div class="taskInfo-blockItem">
            <span>共导入<span class="success-span">{{ taskInfo?.resData?.totalCount }}</span>条数据，</span>
            <span>导入成功<span class="success-span">{{ taskInfo?.resData?.successCount }}</span>条，</span>
            <span>覆盖更新<span class="update-span">{{ taskInfo?.resData?.updateCount }}</span>条，</span>
            <span>导入失败<span class="fail-span">{{ taskInfo?.resData?.failureCount }}</span>条。</span>
          </div>
          <div class="taskInfo-blockItem failReason">
            <span>失败原因：</span>
            <span class="reason-span">{{ (taskInfo?.resData?.failedDetails || []).join(',') }}</span></div>
          <div class="taskInfo-blockItem downLink">
            <el-link
              type="primary"
              underline="always"
              @click="loadErrorReport"
            >
              下载错误报告
            </el-link>
          </div>
        </div>
      </el-alert>
    </template>

    <div class="file-import">
      <div class="content">
        <el-upload
          ref="uploadRef"
          v-model:file-list="fileList"
          :action="importUrl"
          :data="uploadProps.data"
          :auto-upload="false"
          :disabled="disableFileUpload"
          :headers="uploadHeaders"
          :limit="1"
          :on-error="submitFormError"
          :on-exceed="handleExceed"
          :on-success="submitFormSuccess"
          drag
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <template #tip>
            <div class="el-upload__tip download-tips">
              <span>仅允许导入 xlsx 格式文件。</span>
              <el-link
                :underline="false"
                style="font-size: 12px; vertical-align: baseline"
                type="primary"
                @click="handleLoadTemplate"
              >
                下载导入模板
              </el-link>
            </div>
          </template>
        </el-upload>
      </div>
    </div>

    <template v-if="taskInfo.taskId && !taskInfo.isComplete">
      <div class="isReadingStatus">
        <span>文件正在上传中，请勿离开/关闭当前界面！</span>
      </div>
    </template>

    <div class="footer">
      <template v-if="!taskInfo.isComplete">
        <el-button @click="preStep">上一步</el-button>
        <el-button type="primary" @click="submitForm">点击上传</el-button>
      </template>
      <template v-else>
        <el-button @click="preStep">返回</el-button>
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { markRaw } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus';
import download from '@/utils/download';
import * as apis from '@/api/data/dataFileImport/index';
import { getAccessToken, getTenantId } from '@/utils/auth';
import { config } from '@/config/axios/config';
import { pick } from 'min-dash';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  importUrl: string
}>();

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
const emit = defineEmits(['close', 'complete', 'download', 'pre']);

/** 错误报告导出loading */
const exportErrorReportLoading = ref(false)

/** 任务信息 */
const taskInfo = ref<{
  taskId: string
  isLoading: boolean
  loopTime: number
  timer: any
  isComplete: boolean
  resData: {
    totalCount: number | string
    successCount: number | string
    failureCount: number | string
    updateCount: number | string
    failedDetails: string[]
  } | null
  [key: string]: any
}>({
  taskId: '',
  isLoading: false,
  loopTime: 1000 * 5,
  timer: null,
  isComplete: false,
  resData: null
})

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
  message.error('上传失败，请您重新上传！')
  formLoading.value = false
}

/** 文件数超出提示 */
const handleExceed = (): void => {
  message.error('最多只能上传一个文件！')
}

/**
 * @desc 是否禁用文件上传
 */
const disableFileUpload = computed(() => {
  if (taskInfo.value.isComplete) {
    return true;
  }

  return formLoading.value;
})

/**
 * @function
 * @desc 基于导入产生的taskId, 循环加载导入状态
 */
const loopQueryImportStatus = () => {
  taskInfo.value.isLoading = true;
  apis.getImportFileStatus({ taskId: taskInfo.value.taskId }).then((res) => {
    if (res) {
      const { status } = res;
      if (status === 'SUCCESS') {
        const resData: any = { 
          ...pick(res, ['totalCount', 'successCount', 'failureCount', 'updateCount','failedDetails']) 
        };

        taskInfo.value = {
          ...taskInfo.value,
          isLoading: false,
          isComplete: true,
          resData
        };

        message.success('文件上传完毕');
      } else {
        setTimeout(() => {
          loopQueryImportStatus();
        }, taskInfo.value.loopTime);
      }
    }
  });
}

/**
 * @function
 * @desc 导出错误报告
 */
const loadErrorReport = async () => {
  try {
    // 发起导出
    exportErrorReportLoading.value = true
    const data = await apis.downloadErrorReport({ taskId: taskInfo.value.taskId });
    download.excel(data, '导入错误报告.xls')
  } catch {
  } finally {
    exportErrorReportLoading.value = false
  }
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

  taskInfo.value = {
    ...taskInfo.value,
    taskId: response.data,
  };

  loopQueryImportStatus();
}

/**
 * @desc 上一步
 */
const preStep = () => {
  emit('pre');
}

/**
 * @function
 * @desc 提交表单
 */
const submitForm = async () => {
  if (fileList.value.length === 0) {
    message.warning('请选择文件进行上传');
    return;
  }

  uploadRef.value!.submit();
}
</script>
<script lang="ts">
export default { name: 'GetTemplateAndUpload' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>