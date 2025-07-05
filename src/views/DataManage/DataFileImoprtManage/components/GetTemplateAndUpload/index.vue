<template>
  <div class="container">
    <slot name="header"></slot>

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
                下载模板
              </el-link>
            </div>
          </template>
        </el-upload>
      </div>
    </div>

    <div class="footer">
      <el-button @click="preStep">上一步</el-button>
      <el-button type="primary" @click="submitForm">完成提交</el-button>
    </div>
  </div>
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

  // ElMessageBox({
  //     title: '提示',
  //     message: h('div', null, [
  //       h('p', null, [
  //         h('span', null, '请确认合同上传无误，'),
  //         h('span', { style: 'color: red; font-weight: 600;' }, '一旦上传不可再次更改！'),
  //         h('span', null, '若后续合同发生变动，可返回列表项，点击'),
  //         h('span', { style: 'color: green; font-weight: 600;' }, '"申请合同修改"'),
  //         h('span', null, '向上级进行审批，审批通过后允许合同重新上传'),
  //       ]),
  //     ]),
  //     icon: markRaw(Warning),
  //     type: 'warning'
  //   }).then(() => {
  //     formRef.value?.validate().then(res => {
  //       const orderDate = dayjs(formData.orderDate).format('YYYY-MM-DD HH:mm:ss');
  //       uploadProps.value.data = {
  //         id: props.record.id,
  //         orderDate
  //       };

  //       importUrl.value = `${importUrl.value}?id=${props.record.id}&orderDate=${orderDate}`;

  //       uploadRef.value!.submit();
  //     })
  //   }).finally(() => {
  //   });
}
</script>
<script lang="ts">
export default { name: 'GetTemplateAndUpload' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>