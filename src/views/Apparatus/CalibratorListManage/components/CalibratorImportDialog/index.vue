<template>
  <Dialog 
    v-model="dialogVisible" 
    title="仪器导入" 
    width="600"
    @close="handleCancel()"
  >
    <div class="metric-import">
      <div class="swicth-control">
        <el-switch 
          size="large"
          v-model="otherUploadInfo.data.updateSupport" 
          inline-prompt
          active-text="覆盖现有仪器"
          inactive-text="不覆盖现有仪器"  
        />
      </div>
      <div class="content">
        <el-upload
          ref="uploadRef"
          v-model:file-list="fileList"
          :action="importUrl"
          :data="otherUploadInfo.data"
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
      <el-button @click="handleCancel">取 消</el-button>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { h, ref } from 'vue';
import download from '@/utils/download';
import * as apis from '@/api/apparatus/calibrator/index';
import { ElMessageBox, ElSwitch } from 'element-plus';
// import * as MetricApi from '@/api/metric/index';
import { getAccessToken, getTenantId } from '@/utils/auth';

const message = useMessage();

/** 导入的地址 */
const importUrlPrefix = `${import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL}`;
// const importUrlList = {
//   '0': `${importUrlPrefix + '/metric/importIndex'}`,
//   '1': `${importUrlPrefix + '/category/mcs-log/importCategory'}`,
//   '2': `${importUrlPrefix + '/metricData/importCometData'}`,
// };

/** 上传配置信息 */
const dialogVisible = ref(true);
const formLoading = ref(false) // 表单的加载中
const uploadRef = ref();
const fileList = ref([])
const importUrl = ref<string>(`${importUrlPrefix}/apparatus/importIndex`);
const uploadHeaders = ref({
  Authorization: 'Bearer ' + getAccessToken(),
  'tenant-id': getTenantId()
})
const otherUploadInfo = ref({
  data: {
    updateSupport: false
  }
})

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const activeStep = ref<number>(0);

/**【下载模板】指标索引 */
// const loadIndicatorIndexTemplate = async () => {
//   const res = await apis.getIndicatorImportTemplate();
//   download.excel(res, '指标索引.xls');
// };

/**
 * @function
 * @desc 获取文件名
 */
const getFileName = (info: any, defaultName: string) => {
  const content = info.headers['content-disposition'];
  if (!content) {
    return defaultName;
  }

  let fileName = content.split('filename=')[1];
  if (!fileName) {
    return defaultName;
  }

  fileName = decodeURIComponent(fileName);
  return fileName
}

/**【下载模板】获得仪器导入模板 */
const loadIndicatorLayerTemplate = async () => {
  const { data, info } = await apis.getCalibratorImportTemplate();
  const fileName = getFileName(info, '仪器模板.xlsx');
  download.excel(data, fileName);
};

/**
 * @function
 * @desc 下载模版
 */
const handleLoadTemplate = () => {
  loadIndicatorLayerTemplate();
};

/** 上传错误提示 */
const submitFormError = (): void => {
  message.error('上传失败，请您重新上传！');
  formLoading.value = false;
}

/** 文件数超出提示 */
const handleExceed = (): void => {
  message.error('最多只能上传一个文件！');
  formLoading.value = false;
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

  const { failureCount, successCount, failedDetails } = response.data;
  if (failureCount > 0) {
    ElMessageBox({
      title: '提示',
      message: h('div', null, [
        h('p', null, [
          h('span', null, '成功数量：'),
          h('span', { style: 'color: green; font-weight: 600;' }, successCount),
          h('span', null, '，失败数量：'),
          h('span', { style: 'color: red; font-weight: 600;' }, failureCount),
        ]),
        h('p', null, [
          h('span', null, '失败原因：'),
          h('span', { style: 'color: teal' }, failedDetails.join(',')),
        ]),
      ]),
    }).finally(() => {
      formLoading.value = false;
      dialogVisible.value = false;
      emit('complete');
    });
  } else {
    message.alert('上传成功');
    formLoading.value = false;
    dialogVisible.value = false;
    emit('complete');
  }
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
  uploadRef.value!.submit();
}

</script>
<script lang="ts">
export default { name: 'CalibratorImportDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>