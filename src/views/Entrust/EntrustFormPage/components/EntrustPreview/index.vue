<template>
  <div class="EntrustPreview">
    <div v-if="pdfUrl" ref="pdfRef" class="pdf-container"></div>
    <el-empty v-else description="暂无预览" />

    <div class="footer" v-if="action !== 'view'">
      <el-button @click="downloadWord">下载Word</el-button>
      <el-button type="primary" class="big-btn" @click="handleAudit">发起审批</el-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, nextTick, onBeforeUnmount } from 'vue';
import * as apis from '@/api/entrust/entrustList/index';
import download from '@/utils/download';

const Pdfh5 = (window as any).Pdfh5;
const message = useMessage();

/** emit事件 */
const emit = defineEmits(['audit']);

/** 传递的参数 */
const props = defineProps<{
  entrustRecord?: any
  action: 'add' | 'edit' | 'view'
  entrustID?: string
}>();

const pdfRef = ref();
const pdfUrl = ref('');
let pdfIns: any;

const getEntrustId = () => props.entrustRecord?.id || props.entrustID;

const loadPDF = async () => {
  const id = getEntrustId();
  if (!id) return;
  try {
    const res = await apis.exportEntrustPDF({ id });
    const url = URL.createObjectURL(res.data);
    pdfUrl.value = url;
    await nextTick();
    pdfIns = new Pdfh5(pdfRef.value, { pdfurl: url });
  } catch (e) {
    message.error('预览加载失败');
  }
};

const downloadWord = async () => {
  const id = getEntrustId();
  if (!id) return;
  const res = await apis.exportEntrust({ id });
  download.word(res, '委托单.docx');
};

const handleAudit = () => {
  emit('audit');
};

onMounted(() => {
  loadPDF();
});

onBeforeUnmount(() => {
  if (pdfUrl.value) {
    URL.revokeObjectURL(pdfUrl.value);
  }
  pdfIns = null;
});
</script>

<script lang="ts">
export default { name: 'EntrustPreview' };
</script>

<style lang="scss" scoped>
@import url('./index.scss');

.pdf-container {
  min-height: 600px;
}
</style>

