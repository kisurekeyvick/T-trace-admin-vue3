<template>
  <ContentWrap>
    <div class="stepList">
      <el-steps 
        style="max-width: 1000px" 
        :active="activeNumber" 
        align-center
        class="step-control"
      >
        <el-step title="选择导入目标" :icon="EditPen" />
        <el-step title="获取模板、上传文件" :icon="UploadFilled" />
      </el-steps>
    </div>

    <div class="content">
      <template v-if="activeNumber === 1">
        <ChooseImportTarget 
          :sourceOptions="imoprtSourceOptions"
          @next="handleNext($event, 2)"
        />
      </template>

      <template v-if="activeNumber === 2">
        <GetTemplateAndUpload 
          :importUrl="selectSourceOption.importUrl"
          @pre="handlePre(1)"
          @download="uploadFileAction('download', $event)"
          @complete="uploadFileAction('complete')"
        >
          <template #header>
            <div class="headMessage">
              <span>{{ getHeadMessage() }}</span>
            </div>
          </template>
        </GetTemplateAndUpload>
      </template>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { useRouter } from 'vue-router';
import request from '@/config/axios';
import { EditPen, Picture, UploadFilled, InfoFilled, Checked } from '@element-plus/icons-vue';
import ChooseImportTarget from './components/ChooseImportTarget/index.vue';
import GetTemplateAndUpload from './components/GetTemplateAndUpload/index.vue';
import { getImoprtSourceOptions } from './config';
import type { ImoprtSourceOptionsType } from './config';

/** 消息提示 */
const message = useMessage();

/** 路由跳转 */
const router = useRouter();

/** 步骤 */
const activeNumber = ref<number>(1);

/** 导入目标选项 */
const imoprtSourceOptions = ref<Array<ImoprtSourceOptionsType>>(getImoprtSourceOptions())

const selectSourceOption = ref<ImoprtSourceOptionsType | null>(null);

/**
 * @function
 * @desc 下一步
 */
const handleNext = (event: ImoprtSourceOptionsType, nextActiveNumber: number) => {
  selectSourceOption.value = event;
  activeNumber.value = nextActiveNumber;
}

/**
 * @function
 * @desc 上一步
 */
const handlePre = (nextActiveNumber: number) => {
  activeNumber.value = nextActiveNumber;
  selectSourceOption.value = null;
}

/**
 * @function
 * @desc 下载模版
 */
const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/${selectSourceOption.value?.templateUrl}`, params })
}

const getHeadMessage = () => {
  const { label } = selectSourceOption.value!;
  return `导入目标：${label}`
}

/**
 * @function
 * @desc 处理上传操作
 */
const uploadFileAction = async (action: 'add' | 'close' | 'complete' | 'download', event: any) => {
  if (action === 'complete') {
    /** 重置 */
    handlePre(1);
  } else if (action === 'download') {
    const { download } = event;
    const data = await getImportTemplate();
    download.excel(data, `${selectSourceOption.value?.label}.xlsx`);
  }
}

</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>