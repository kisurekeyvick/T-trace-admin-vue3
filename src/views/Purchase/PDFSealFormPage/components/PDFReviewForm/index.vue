<template>
  <div class="PDFReviewForm">
    <template v-if="pdfUrl">
      <PDFReview 
        :pdfUrl="pdfUrl"
        :sealList="sealList"
        @save="handleSave"
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import PDFReview from '@/components/PDFReview/index.vue';
import type { SealLocation, PdfSealInfo } from '@/components/PDFReview/config';
import * as apis from '@/api/contract/sealApply/index';
import { config } from '@/config/axios/config';

const message = useMessage();

/** emit事件 */
const emit = defineEmits(['complete']);

/** 传递的参数 */
const props = defineProps<{
  formId: string
}>();

/** 公章 */
const sealList = ref<Array<{
  url: string
  label: string
}>>([]);
const pdfUrl = ref<string>();
const pedOriginUrl = ref<string>();

/**
 * @function
 * @desc 加载公章信息
 */
const loadSealInfo = () => {
  apis.getSealImgList({}).then((res) => {
    if (res) {
      sealList.value = [{
        url: `${config.file_prePath}${res}`,
        label: '公章'
      }]
    }
  });

  apis.getSealApply(props.formId).then((res) => {
    if (res) {
      const { preSealFilePath } = res;
      pdfUrl.value = `${config.file_prePath}${preSealFilePath}`;
      pedOriginUrl.value = preSealFilePath;
    }
  });
}

/**
 * @function
 * @desc 执行保存
 * @param params 
 */
 const handleSave = (params: {
  sealLocationList: SealLocation[]
  pdfSealList: PdfSealInfo[]
}) => {
  debugger
  const payload = {
    sealApplyId: props.formId,
    pdfPath: pedOriginUrl.value,
    /** todo */
    sealImagePath: '2',
    positions: params.pdfSealList.map(item => ({
    pageNum: item.pdfPageNum,
    x: item.pdfX,
    y: 841.92-item.pdfY
    }))
    // positions: params.sealLocationList.map(item => ({
    // pageNum: item.pdfPageNum,
    // x: item.sealX,
    // y: item.sealY
    // }))
  }
  apis.generateSeal(payload).then(() => {
    message.success('保存成功');
    emit('complete');
  });
}

onMounted(() => {
  loadSealInfo();
})
</script>
<script lang="ts">
export default { name: 'PDFReviewForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>