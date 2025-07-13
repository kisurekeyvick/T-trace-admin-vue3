<template>
  <div class="PDFReviewForm">
    <template v-if="pdfUrl">
      <PDFReview
        :pdfUrl="pdfUrl"
        :sealList="sealList"
        :sealTotal="sealTotal"
        :loadMoreSeals="loadMoreSeals"
        ref="PDFReviewRef"
        @save="handleSave"
        @cancel="onCancel"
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
import { ElLoading } from "element-plus";

const message = useMessage();

/** emit事件 */
const emit = defineEmits(["complete", "cancel"]);

/** 传递的参数 */
const props = defineProps<{
  formId: string;
}>();

/** 印章列表（分页加载） */
const sealList = ref<
  Array<{
    url: string;
    label: string;
    width?: number;
    height?: number;
    id?: number; // 加入 sealManageId
  }>
>([]);

/** 分页相关 */
const sealPageNo = ref(1);
const sealPageSize = 10;
const sealTotal = ref(0);

/** PDF 文件地址 */
const pdfUrl = ref<string>();
const pedOriginUrl = ref<string>();
const PDFReviewRef = ref();
const saving = ref();

/**
 * @function
 * @desc 加载印章信息（分页）
 */
const loadSealInfo = async () => {
  try {
    const sealRes = await apis.getSealImgList({
      pageNo: sealPageNo.value,
      pageSize: sealPageSize,
    });

    const list = sealRes?.list || [];
    const total = sealRes?.total || 0;

    const sealItems = list.map((item: any) => ({
      url: `${config.file_prePath}${item.sealImagePath}`,
      label: item.sealName || '印章',
      width: item.sealWidth,
      height: item.sealHeight,
      id: item.id // 加入真实ID
    }));

    if (sealPageNo.value === 1) {
      sealList.value = sealItems;
    } else {
      sealList.value.push(...sealItems);
    }

    sealTotal.value = total;

    // 加载 PDF 文件路径
    if (!pdfUrl.value) {
      const applyRes = await apis.getSealApply(props.formId);
      if (applyRes?.preSealFilePath) {
        pdfUrl.value = `${config.file_prePath}${applyRes.preSealFilePath}`;
        pedOriginUrl.value = applyRes.preSealFilePath;
      }
    }
  } catch (e) {
    message.error("加载失败");
  }
};

/**
 * @function
 * @desc 加载更多印章（点击“加载更多”按钮时触发）
 */
const loadMoreSeals = () => {
  if (sealList.value.length < sealTotal.value) {
    sealPageNo.value += 1;
    loadSealInfo();
  }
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
    saving.value = ElLoading.service({
      lock: true,
      text: '正在处理...',
      background: 'rgba(0, 0, 0, 0.7)'
    })
    const positions = params.pdfSealList.map((item) => ({
      sealManageId: item.sealManageId,
      pageNum: item.pdfPageNum,
      x: item.ratioX,
      y: item.ratioY,
      percent: true
    }));

    const payload = {
      sealApplyId: props.formId,
      positions
    };

    apis.generateSeal(payload)
      .then(() => {
        message.success('保存成功');
        emit('complete');
        resolve('');
      })
      .finally(() => {
        saving.value?.close();
      });
  });
};

const onSave = () => {
  const params = PDFReviewRef.value.onGetFormData();
  return handleSave(params);
}

const onCancel = () => {
  emit('cancel');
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