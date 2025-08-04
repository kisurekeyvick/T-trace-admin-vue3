<template>
  <div class="EntrustPreview" v-loading="isLoading">
      <!-- 使用 vue-pdf-embed 渲染 pdf 预览 -->
    <div class="preview-container">
      <div class="preview-header">
        <el-button 
         type="success"
          @click="downloadWord"
          class="download-btn">
          下载Word版
        </el-button>

        <el-button 
         type="success"
          @click="downloadPdf"
          class="download-btn">
          下载PDF版
        </el-button>

            <el-button  v-if="action !== 'view'" type="primary" class="big-btn" @click="handleAudit">发起审批</el-button>
   <el-button type="primary" @click="handlePrint">打印</el-button>


      </div>
      <VuePdfEmbed
        v-if="pdfUrl"
        :source="pdfUrl"
        class="pdf-container"
      />
      <el-empty v-else description="暂无预览" />
    </div>

    </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import VuePdfEmbed from "vue-pdf-embed";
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


const pdfBlob = ref<Blob | null>(null); // PDF blob
const pdfUrl = ref<string | null>(null); // PDF url
const isLoading = ref(false); // 加载中状态

const getEntrustId = () => props.entrustRecord?.id || props.entrustID;


// 加载PDF并生成blob
const loadPDF = async () => {
  const id = getEntrustId();
  if (!id) return;
  isLoading.value = true;
  try {
    const res = await apis.exportEntrustPDF({ id }); // 必须是 responseType: 'blob'
    pdfBlob.value = res.data;
  } catch (e) {
    message.error("预览加载失败");
  } finally {
    isLoading.value = false;
  }
};

// 监听 pdfBlob 变化，生成 url
import { watch } from "vue";
let lastUrl: string | null = null;
watch(pdfBlob, (blob) => {
  if (lastUrl) {
    URL.revokeObjectURL(lastUrl);
    lastUrl = null;
  }
  if (blob) {
    lastUrl = URL.createObjectURL(blob);
    pdfUrl.value = lastUrl;
  } else {
    pdfUrl.value = null;
  }
});

const handlePrint = () => {
  if (!pdfUrl.value) {
    message.error("暂无可打印内容");
    return;
  }
  // 创建隐藏iframe
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  iframe.src = pdfUrl.value;

  document.body.appendChild(iframe);

  iframe.onload = function () {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (e) {
      message.error("打印失败，请手动下载后打印");
    }
    // 打印后移除iframe
    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 1000);
  };
};



const downloadWord = async () => {
  const id = getEntrustId();
  if (!id) return;
  const res = await apis.exportEntrust({ id });
  download.word(res, "委托单.docx");
};


const downloadPdf = async () => {
  const id = getEntrustId();
  if (!id) return;
  const res = await apis.exportEntrustPDF({ id });
  download.pdf(res, "委托单.pdf");
};


const handleAudit = () => {
  emit("audit");
};

onMounted(() => {
  loadPDF();
});


onBeforeUnmount(() => {
  pdfBlob.value = null;
  if (lastUrl) {
    URL.revokeObjectURL(lastUrl);
    lastUrl = null;
  }
});
</script>

<script lang="ts">
export default { name: "EntrustPreview" };
</script>

<style lang="scss" scoped>
@import url("./index.scss");

</style>

