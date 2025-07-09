<template>
  <div>
    <!-- <DevelopingResult /> -->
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
import type { SealLocation,PdfSealInfo} from '@/components/PDFReview/config';
import * as apis from '@/api/contract/sealApply/index';
import { propTypes } from '@/utils/propTypes'
import { config } from '@/config/axios/config';

const message = useMessage()

// 接受父组件参数
const props = defineProps({
  id: propTypes.string.def(''),
})

const sealList = ref<Array<{
  url: string
  label: string
}>>([])

const pdfUrl = ref<string>();
const pedOriginUrl = ref<string>();

const loadData = () => {
  apis.getSealImgList({}).then((res) => {
    if (res) {
      sealList.value = [{
        url: `${config.file_prePath}${res}`,
        label: '公章'
      }]
    }
  });

  apis.getSealApply(props.id || '2').then((res) => {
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
    sealApplyId: props.id,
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
    message.success('保存成功')
  });
}

onMounted(() => {
  loadData();
})
</script>
