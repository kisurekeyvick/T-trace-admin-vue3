<template>
  <div>
    <!-- <DevelopingResult /> -->
    <template v-if="pdfUrl">
      <PDFReview 
        :pdfUrl="pdfUrl"
        :sealList="sealList"
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import PDFReview from '@/components/PDFReview/index.vue'
import * as apis from '@/api/contract/sealApply/index';
import { propTypes } from '@/utils/propTypes'
import { config } from '@/config/axios/config';

// 接受父组件参数
const props = defineProps({
  id: propTypes.string.def(''),
})

const sealList = ref<Array<{
  url: string
  label: string
}>>([])

const pdfUrl = ref<string>();

const loadData = () => {
  apis.getSealImgList({}).then((res) => {
    if (res) {
      sealList.value = [{
        url: `${config.file_prePath}${res}`,
        label: '公章'
      }]
    }
  });
  // apis.getSealApply(props.id).then((res) => {
  //   debugger
  // })
  apis.getSealApply('2').then((res) => {
    if (res) {
      const { preSealFilePath } = res;
      pdfUrl.value = `${config.file_prePath}${preSealFilePath}`;
      console.log('pdfUrl.value', pdfUrl.value)
    }
  });
}

onMounted(() => {
  loadData();
})
</script>
