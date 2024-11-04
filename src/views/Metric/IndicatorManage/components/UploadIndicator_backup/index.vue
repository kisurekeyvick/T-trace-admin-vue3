<template>
  <Dialog 
    v-model="dialogVisible" 
    title="指标导入" 
    width="600"
  >
    <div class="metric-import">
      <div class="stepList">
        <el-steps
          style="max-width: 600px"
          :space="200"
          finish-status="success"
          :active="activeStep"
          simple
        >
          <el-step title="导入实体" />
          <el-step title="导入指标" />
          <el-step title="导入数据" />
        </el-steps>
      </div>
      <div class="content">
        <el-upload
          ref="uploadRef"
          v-model:file-list="fileList"
          :action="importUrl"
          :auto-upload="false"
          :disabled="formLoading"
          :headers="uploadHeaders"
          :limit="1"
          :on-error="submitFormError"
          :on-exceed="handleExceed"
          :on-success="submitFormSuccess"
          accept=".xlsx, .xls"
          drag
        >
          <Icon icon="ep:upload" />
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <template #tip>
            <div class="el-upload__tip download-tips">
              <span>仅允许导入 xls、xlsx 格式文件。</span>
              
              <el-link
                :underline="false"
                style="font-size: 12px; vertical-align: baseline"
                type="primary"
                @click="handleLoadTemplate"
              >
                下载模板
              </el-link>
            </div>
          </template>
        </el-upload>
      </div>
    </div>

    <template #footer>
      <template v-if="activeStep === 3">
        <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      </template>
      <template v-if="activeStep > 0 && activeStep < 3">
        <el-button @click="handlePreStep">上一步</el-button>
      </template>
      <el-button @click="handleCancel">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import download from '@/utils/download';
import * as apis from '@/api/metric/indicator/index';
import * as MetricApi from '@/api/metric/index';
import { getAccessToken, getTenantId } from '@/utils/auth';

const message = useMessage();

/** 导入的地址 */
const importUrlPrefix = `${import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL}`;
const importUrlList = {
  '0': `${importUrlPrefix + '/metric/importIndex'}`,
  '1': `${importUrlPrefix + '/category/mcs-log/importCategory'}`,
  '2': `${importUrlPrefix + '/metricData/importCometData'}`,
};

/** 上传配置信息 */
const dialogVisible = ref(true);
const formLoading = ref(false) // 表单的加载中
const uploadRef = ref();
const fileList = ref([])
const importUrl = ref<string>(importUrlList['0']);
const uploadHeaders = ref({
  Authorization: 'Bearer ' + getAccessToken(),
  'tenant-id': getTenantId()
})

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const activeStep = ref<number>(0);

/**【下载模板】指标索引 */
const loadIndicatorIndexTemplate = async () => {
  const res = await apis.getIndicatorImportTemplate();
  download.excel(res, '指标索引.xls');
};

/**【下载模板】层级关系 */
const loadIndicatorLayerTemplate = async () => {
  const res = await MetricApi.getIndicatorLayerImportTemplate();
  download.excel(res, '层级关系.xls');
};

/**
 * @function
 * @desc 下载模版
 */
const handleLoadTemplate = () => {
  if (activeStep.value === 0) {
    loadIndicatorIndexTemplate();
  } else if (activeStep.value === 1) {
    loadIndicatorLayerTemplate();
  } else if (activeStep.value === 2) {

  }
};

/**
 * @function
 * @desc 下一步
 */
const handleNextStep = () => {
  let nextValue: number = 0;
  if (activeStep.value === 0) {
    nextValue = 1;
    importUrl.value = importUrlList['1'];
  } else if (activeStep.value === 1) {
    nextValue = 2;
    importUrl.value = importUrlList['2'];
  } else if (activeStep.value === 2) {
    nextValue = 3;
  }
  
  activeStep.value === nextValue;
}

/**
 * @function
 * @desc 返回上一步
 */
const handlePreStep = () => {
  let nextValue: number = 0;
  if (activeStep.value === 1) {
    nextValue = 0;
    importUrl.value = importUrlList['0'];
  } else if (activeStep.value === 2) {
    nextValue = 1;
    importUrl.value = importUrlList['1'];
  } else if (activeStep.value === 3) {
    nextValue = 2;
    importUrl.value = importUrlList['2'];
  }

  activeStep.value === nextValue;
}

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
 * @function
 * @desc 文件上传成功
 */
const submitFormSuccess = (response: any) => {
  if (response.code !== 0) {
    message.error(response.msg);
    formLoading.value = false;
    return
  }

  message.alert('上传成功');
  formLoading.value = false;
  dialogVisible.value = false;
  handleNextStep();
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
const submitForm = () => {
  emit('complete');
}

</script>
<script lang="ts">
export default { name: 'UploadIndicator' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>