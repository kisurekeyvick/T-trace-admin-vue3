<template>
  <div class="EntrustPreview" v-loading="isLoading">
    <!-- 使用 vue-pdf-embed 渲染 pdf 预览 -->
    <div class="preview-header" :class="[togglePDF ? 'border' : '']">
      <div class="preview-headerLeft">
        <template v-if="togglePDF">
          <span class="toggleBox" @click="toggleShowPDF">
            <span 
              class="toggleBox-icon"
              :class="[canShowPDFInfo.bool ? 'down-animate' : 'up-animate']"
            >
              <i class="iconfont icon-expand-down"></i>
            </span>
            {{ canShowPDFInfo.bool ? '点击收起' : '点击展开' }}
          </span>
        </template>
      </div>
      <div class="preview-headerRight">
        <el-button 
          type="success"
          @click="downloadWord"
          :disabled="!pdfPreviewUrl"
          class="download-btn">
          下载Word版
        </el-button>

        <el-button 
          type="success"
          @click="downloadPdf"
          :disabled="!pdfPreviewUrl"
          class="download-btn">
          下载PDF版
        </el-button>

        <el-button 
          type="primary" 
          :disabled="!pdfPreviewUrl" 
          @click="handlePrintPreview">
          打印预览
        </el-button>

        <el-button 
          v-if="action !== 'view'" 
          type="primary" 
          class="big-btn" 
          @click="handleAudit">
          发起审批
        </el-button>
      </div>
    </div>

    <template v-if="canShowPDFInfo.bool">
      <VuePdfEmbed
        :source="pdfPreviewUrl"
        class="pdf-container"
      />
    </template>
    <template v-else-if="!pdfPreviewUrl">
      <el-empty description="暂无预览" />
    </template>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import VuePdfEmbed from "vue-pdf-embed";
import * as apis from "@/api/entrust/entrustList/index";
import download from "@/utils/download";
import { useBaseUrlPrefix } from '@/config/axios/config';

const message = useMessage();

/** emit事件 */
const emit = defineEmits(["audit"]);

/** 传递的参数 */
const props = defineProps<{
  entrustRecord?: any;
  action: "add" | "edit" | "view";
  entrustID?: string;
  togglePDF?: boolean
}>();

const canShowPDFInfo = ref<{
  bool: boolean;
}>({
  bool: false,
});
const pdfPreviewUrl = ref<string | null>(null); // PDF url
const pdfUrl = ref<string | null>(null); // PDF url
const isLoading = ref(false); // 加载中状态

/**
 * @desc 获取委托单id
 */
const getEntrustId = () => props.entrustRecord?.id || props.entrustID;

// 加载PDF
const loadPDF = async () => {
  const id = getEntrustId();
  if (!id) {
    return
  };

  isLoading.value = true;
  const res = await apis.exportEntrustPDF({ id }).catch(() => {
    message.error("预览加载失败");
  }).finally(() => {
    isLoading.value = false;
  });

  pdfUrl.value  = import.meta.env.VITE_FILE_BUCKET  + res;// 后端返回的就是 url 字符串 
  pdfPreviewUrl.value = useBaseUrlPrefix() + import.meta.env.VITE_FILE_BUCKET  + res;// 后端返回的就是 url 字符串
  canShowPDFInfo.value.bool = true;
};

const handlePrintPreview = () => {
  if (!pdfUrl.value) {
    message.error("暂无可打印内容");
    return;
  }
  const viewerUrl = useBaseUrlPrefix() + '/pdfjs/web/viewer.html?file=' + encodeURIComponent(pdfUrl.value);
  window.open(viewerUrl, '_blank');
};

/**
 * @function
 * @desc 下载委托单 word文档
 */
const downloadWord = async () => {
  const id = getEntrustId();
  if (!id) return;
  const res = await apis.exportEntrust({ id });
  download.word(res, "委托单.docx");
};

/**
 * @function
 * @desc 下载委托单 pdf文档
 */
const downloadPdf = () => {
  if (!pdfUrl.value) {
    message.error("暂无可下载内容");
    return;
  }

  const a = document.createElement('a');
  a.href = pdfUrl.value;
  const projectName = props.entrustRecord?.projectName || "项目";
  const id = props.entrustRecord?.id != null ? String(props.entrustRecord.id) : "";
  const fileName = `${id}_${projectName}委托单.pdf`;  a.download = fileName;
  a.target = "_blank";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

const handleAudit = () => {
  emit("audit");
};

const toggleShowPDF = () => {
  canShowPDFInfo.value.bool = !canShowPDFInfo.value.bool;
}

watch(() => [props.entrustRecord, props.entrustID], () => {
  loadPDF();
}, { immediate: true });
</script>
<script lang="ts">
export default { name: "EntrustPreview" };
</script>

<style lang="scss" scoped>
@import url("./index.scss");
</style>

