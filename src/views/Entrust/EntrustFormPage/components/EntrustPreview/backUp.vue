<template>
  <div class="EntrustPreview" v-loading="isLoading">
    <!-- pdf.js 预览，传递 bloburl 给 viewer.html -->
    <template v-if="pdfjsIframeUrl">
      <iframe
        :src="pdfjsIframeUrl"
        class="PDFFrame"
      ></iframe>
    </template>
    <template v-else-if="!pdfjsIframeUrl && !isLoading">
      <el-empty description="暂无预览" />
    </template>

    <div class="footer">
      <el-button 
        :disabled="pdfjsIframeUrl ? false : true" 
        @click="downloadWord">
        下载Word
      </el-button>
      <template v-if="action !== 'view'">
        <el-button type="primary" class="big-btn" @click="handleAudit">发起审批</el-button>
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount, computed } from "vue";
import * as apis from "@/api/entrust/entrustList/index";
import download from "@/utils/download";

const message = useMessage();

/** emit事件 */
const emit = defineEmits(["audit"]);

/** 传递的参数 */
const props = defineProps<{
  entrustRecord?: any;
  action: "add" | "edit" | "view";
  entrustID?: string;
}>();

const isLoading = ref(true); // 加载中状态
const pdfUrl = ref('');
const pdfjsIframeUrl = ref('');

//?file=${encodeURIComponent(pdfUrl.value)}

const getEntrustId = () => props.entrustRecord?.id || props.entrustID;

// 加载PDF并生成blob url
const loadPDF = async () => {
  const id = getEntrustId();
  if (!id) return;
  isLoading.value = true;
  try {
    const res = await apis.exportEntrustPDF({ id }); // 必须是 responseType: 'blob'
    const blobPdfUrl = URL.createObjectURL(res.data);
    pdfUrl.value = blobPdfUrl;

    if (blobPdfUrl) {
      const finalPath = `/t-trace-admin/pdfjs/web/viewer.html?file=${encodeURIComponent(blobPdfUrl)}`;
      pdfjsIframeUrl.value = finalPath;
    }
  } catch (e) {
    message.error("预览加载失败");
  } finally {
    isLoading.value = false;
  }
};

const downloadWord = async () => {
  const id = getEntrustId();
  if (!id) return;
  const res = await apis.exportEntrust({ id });
  download.word(res, "委托单.docx");
};

const handleAudit = () => {
  emit("audit");
};

onMounted(() => {
  loadPDF();
});

onBeforeUnmount(() => {
  if (pdfUrl.value) {
    URL.revokeObjectURL(pdfUrl.value);
    pdfUrl.value = "";
  }
});
</script>

<script lang="ts">
export default { name: "EntrustPreview" };
</script>

<style lang="scss" scoped>
@import url("./index.scss");

.pdf-container {
  min-height: 600px;
}
</style>
