<template>
  <Dialog v-model="dialogVisible" :title="title || '预览打印标签'" width="580" @close="cancel">
    <el-form label-width="80px">
      <el-form-item label="打印机">
        <el-select v-model="selectedUid" placeholder="请选择打印机">
          <el-option
            v-for="device in deviceList"
            :key="device.uid"
            :label="device.name"
            :value="device.uid"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="标签预览">
        <div v-show="previewEnabled" style="border: 1px solid #ccc; padding: 12px;">
          <div
            ref="labelRef"
            class="label-area"
            style="width: 400px; height: 240px; background: #fff; color: #000; font-size: 14px; padding: 10px; display: flex; flex-direction: column; justify-content: space-between;"
          >
            <div>
              <div style="font-size: 18px; font-weight: bold;">产品编码：{{ props.content }}</div>
              <div style="margin-top: 4px;">规格尺寸：80×60mm</div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 10px;">
              <canvas ref="barcodeCanvas" style="height: 60px; width: 260px;"></canvas>
              <canvas ref="qrcodeCanvas" style="width: 100px; height: 100px;"></canvas>

            </div>
          </div>
        </div>
        <el-checkbox v-model="previewEnabled">显示预览</el-checkbox>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <!-- <el-button :disabled="!selectedUid" type="primary" @click="handlePrintLabel">打印标签</el-button> -->
        <el-button  type="primary" @click="handlePrintLabel">打印标签</el-button>

      </div>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import BrowserPrintService from '@/utils/browserPrint';
import html2canvas from 'html2canvas';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';

const props = defineProps<{ title?: string; content: string }>();
const emit = defineEmits(['close', 'complete']);

const dialogVisible = ref(true);
const deviceList = ref<any[]>([]);
const selectedUid = ref<string>('');
const labelRef = ref<HTMLElement | null>(null);
const previewEnabled = ref(true);
const barcodeCanvas = ref<HTMLCanvasElement | null>(null);
const qrcodeCanvas = ref<HTMLCanvasElement | null>(null);

const cancel = () => emit('close');

const getPrintDeviceList = async () => {
  try {
    await BrowserPrintService.init();
    const list = BrowserPrintService.getDevices();
    deviceList.value = list;
    if (list.length > 0) {
      selectedUid.value = list[0].uid;
      BrowserPrintService.selectDeviceByUid(list[0].uid);
    }
  } catch (e) {
    ElMessage.error('加载打印设备失败，请检查驱动或USB连接');
  }
};

watch(selectedUid, (uid) => {
  if (uid) BrowserPrintService.selectDeviceByUid(uid);
});

watch(() => props.content, async (content) => {
  renderCode(content);
}, { immediate: true });


const renderCode = async (content: string) => {
  if (barcodeCanvas.value) {
    JsBarcode(barcodeCanvas.value, content, {
      format: 'CODE128',
      lineColor: '#000',
      width: 2,
      height: 60,
      displayValue: false
    });
  }

  if (qrcodeCanvas.value) {
    await QRCode.toCanvas(qrcodeCanvas.value, content, {
      margin: 1,
      width: 100
    });
  }
};


/**
 * 将 DOM 渲染为高分辨率 PNG Blob
 */
const renderElementToHighResBlob = async (
  el: HTMLElement,
  widthMm: number,
  heightMm: number,
  dpi: number = 203
): Promise<Blob> => {
  const mmToInch = 25.4;
  const widthPx = Math.round((widthMm / mmToInch) * dpi);
  const heightPx = Math.round((heightMm / mmToInch) * dpi);

  const canvas = await html2canvas(el, {
    backgroundColor: '#ffffff',
    width: widthPx,
    height: heightPx,
    scale: 1,
    useCORS: true,
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('无法生成 PNG Blob'));
    }, 'image/png');
  });
};

const handlePrintLabel = async () => {
  try {
    const el = labelRef.value;
    if (!el) throw new Error('标签 DOM 未加载');

    const blob = await renderElementToHighResBlob(el, 50, 30, 203); // 50x30mm, 203dpi
    const blobUrl = URL.createObjectURL(blob);
    await BrowserPrintService.printImageAsZpl(blobUrl);

    ElMessage.success('打印成功');
    emit('complete');
    cancel();
  } catch (e) {
    console.error('打印失败详情：', e);
    ElMessage.error('打印失败，请确认打印机状态或连接是否正常');
  }
};

onMounted(() => {
  nextTick(() => {
    getPrintDeviceList();
    renderCode(props.content); // 初始内容渲染
  });
});


</script>

<script lang="ts">
export default {
  name: 'BrowserPrintDialog',
};
</script>

<style scoped>
.label-area canvas {
  image-rendering: pixelated;
}
</style>
