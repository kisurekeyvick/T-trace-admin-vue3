<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="handleCancel()"
  >
    <div class="form-box">
      <el-form
        ref="formRef"
        :inline="true"
        :model="formData"
        :rules="formRule"
        label-width="110px"
      >
        <el-form-item label="合同签阅时间:" prop="orderDate">
          <el-date-picker
            v-model="formData.orderDate"
            type="datetime"
            placeholder="请选择时间"
          />
        </el-form-item>
      </el-form>
    </div>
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
          :limit="100"
          :on-error="submitFormError"
          :on-exceed="handleExceed"
          :on-success="submitFormSuccess"
          drag
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <!-- <template #tip>
            accept=".xlsx"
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
          </template> -->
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
import { ElMessageBox } from 'element-plus';
import { dayjs, type FormInstance, type FormRules } from 'element-plus';
import { UploadFilled, Warning } from '@element-plus/icons-vue';
import download from '@/utils/download';
import * as apis from '@/api/contract/contractList/index';
import { getAccessToken, getTenantId } from '@/utils/auth';
import { useDEVBaseUrl } from '@/config/axios/config';
import { IFormData, getInitFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  title: string
}>();

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  orderDate: [{  required: true, message: '请选择签阅时间', trigger: 'blur' }],
});


/** 导入的地址 */
const importUrlPrefix = `${useDEVBaseUrl()}`;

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
const importUrl = ref<string>(`${importUrlPrefix}/trace/contract/upload`);
const uploadHeaders = ref({
  Authorization: 'Bearer ' + getAccessToken(),
  'tenant-id': getTenantId()
})

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const activeStep = ref<number>(0);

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

// /**【下载模板】获得指标索引导入模板 */
// const loadIndicatorLayerTemplate = async () => {
//   const { data, info } = await apis.getCategoryImportTemplate();
//   const fileName = getFileName(info, '指标索引导模板.xlsx');
//   download.excel(data, fileName);
// };

/**
 * @function
 * @desc 下载模版
 */
// const handleLoadTemplate = () => {
//   loadIndicatorLayerTemplate();
// };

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

  ElMessageBox({
      title: '提示',
      message: h('div', null, [
        h('p', null, [
          h('span', null, '请确认合同上传无误，'),
          h('span', { style: 'color: red; font-weight: 600;' }, '一旦上传不可再次更改！'),
          h('span', null, '若后续合同发生变动，可返回列表项，点击'),
          h('span', { style: 'color: green; font-weight: 600;' }, '"申请合同修改"'),
          h('span', null, '向上级进行审批，审批通过后允许合同重新上传'),
        ]),
      ]),
      icon: markRaw(Warning),
      type: 'warning'
    }).then(() => {
      formRef.value?.validate().then(res => {
        const orderDate = dayjs(formData.orderDate).format('YYYY-MM-DD HH:mm:ss');
        uploadProps.value.data = {
          id: props.record.id,
          orderDate
        };

        importUrl.value = `${importUrl.value}?id=${props.record.id}&orderDate=${orderDate}`;

        uploadRef.value!.submit();
      })
    }).finally(() => {
    });
}

</script>
<script lang="ts">
export default { name: 'UploadContract' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>