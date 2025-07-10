<template>
  <div class="PDFReviewForm">
    <template v-if="pdfUrl">
      <PDFReview 
        :pdfUrl="pdfUrl" 
        :sealList="sealList"
        ref="PDFReviewRef" 
        @save="handleSave" 
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import PDFReview from "@/components/PDFReview/index.vue";
import type { SealLocation, PdfSealInfo } from "@/components/PDFReview/config";
import * as apis from "@/api/contract/sealApply/index";
import { config } from "@/config/axios/config";
import { t } from "@/hooks/web/useI18n";

const message = useMessage();

/** emit事件 */
const emit = defineEmits(["complete"]);

/** 传递的参数 */
const props = defineProps<{
  formId: string;
}>();

/** 公章 */
const sealList = ref<
  Array<{
    url: string;
    label: string;
  }>
>([]);
const pdfUrl = ref<string>();
const pedOriginUrl = ref<string>();
const PDFReviewRef = ref();

/**
 * @function
 * @desc 加载公章信息
 */
const loadSealInfo = () => {
  apis.getSealImgList({}).then((res) => {
    if (res) {
      sealList.value = [
        {
          url: `${config.file_prePath}${res}`,
          label: "公章",
        },
      ];
    }
  });

  apis.getSealApply(props.formId).then((res) => {
    if (res) {
      const { preSealFilePath } = res;
      pdfUrl.value = `${config.file_prePath}${preSealFilePath}`;
      pedOriginUrl.value = preSealFilePath;
    }
  });
};

/**
 * @function
 * @desc 执行保存
 * @param params
 */
const handleSave = (params: {
  sealLocationList: SealLocation[];
  pdfSealList: PdfSealInfo[];
}) => {
  return new Promise((resolve) => {
    const payload = {
      sealApplyId: props.formId,
      pdfPath: pedOriginUrl.value,
      sealImageId: "1",
      sealImagePath: "1",
      positions: params.pdfSealList.map((item) => ({
        pageNum: item.pdfPageNum,
        x: item.ratioX,
        y: item.ratioY,
        percent: true,
      })),
    };

    apis.generateSeal(payload).then(() => {
      message.success("保存成功");
      emit("complete");
      resolve('');
    });
  });
};

const onSave = () => {
  const params = PDFReviewRef.value.onGetFormData();
  return handleSave(params);
}

defineExpose({
  'onSave': onSave,
})

onMounted(() => {
  loadSealInfo();
});
</script>
<script lang="ts">
export default { name: "PDFReviewForm" };
</script>
<style lang="scss" scoped>
@import url("./index.scss");
</style>
