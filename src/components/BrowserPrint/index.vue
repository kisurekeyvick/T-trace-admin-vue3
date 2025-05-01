<template>
  <Dialog v-model="dialogVisible" :title="title || '预览打印标签'" width="1000" @close="cancel">
    <el-form label-width="80px">
      <el-form-item label="打印机">
        <el-select v-model="selectedUid" placeholder="请选择打印机">
          <el-option v-for="device in deviceList" :key="device.uid" :label="device.name" :value="device.uid" />
        </el-select>
      </el-form-item>

      <el-form-item label="标签预览">
        <div
          id="div_print"
          style="width: 400px; height: 240px; border: 1px solid #000; background: white; padding: 8px; font-size: 12px; font-family: SimSun;"
        >
          <table style="width: 100%; height: 100%; border: 1px solid #000; border-collapse: collapse;">
            <tbody>
              <tr>
                <td colspan="2" style="text-align: center; font-size: 14pt; font-weight: bold; border: 1px solid #000;">{{ data.company }}</td>
              </tr>
              <tr>
                <td style="border: 1px solid #000; padding-left: 4px;">样品编号: {{ data.sampleCode }}</td>
                <td style="border: 1px solid #000; padding-left: 4px;">{{ data.sampleType }}</td>
              </tr>
              <tr>
                <td style="border: 1px solid #000; padding-left: 4px; width: 180px;">测点(频次): {{ data.point }}</td>
                <td style="border: 1px solid #000; padding-left: 4px;">固定剂: {{ data.fixative }}</td>
              </tr>
              <tr>
                <td style="border: 1px solid #000; padding-left: 4px; width: 180px;">
                  <p style="font-size: 10pt;">因子：{{ data.factor }}</p>
                </td>
                <div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
                    <canvas ref="qrcodeCanvas" style="width: 60px; height:60px;"></canvas>
                    <span style="font-size: 10pt; line-height: 1;">{{ data.qrcodeText }}</span>
                  </div>
              </tr>
              <tr>
                <td colspan="2" style="border: 1px solid #000; padding-left: 4px;">
                  样品状态：
                  <span v-for="state in data.statusList" :key="state.label">
                    <input type="checkbox" :checked="state.checked"  /> {{ state.label }}
                  </span>
                </td>
              </tr>
              <tr>
                <td colspan="2" style="border: 1px solid #000; padding-left: 4px;">
                  采样日期：{{ data.date }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="handlePrintLabel">打印标签</el-button>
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


const props = withDefaults(defineProps<{
  title?: string; content: string; 
  data: {
    title?: string;
    content: string 
    company: string;
    sampleCode: string;
    sampleType: string;
    point: string;
    fixative: string;
    factor: string;
    qrcodeText: string;
    statusList: { label: string; checked: boolean }[];
    date: string;
  };
}>(), {
  data: () => ({
    title: '测试打印title01TK-1',
    content: 'YZ2504331001TK-1' ,
    company: '杭州天量检测科技有限公司',
    sampleCode: 'YZ2504331001TK-1',
    sampleType: '烟尘气（燃烧）',
    point: 'DA007(第1次)',
    fixative: '',
    factor: '低浓度颗粒物',
    qrcodeText: '201379725',
    statusList: [
      { label: '待测', checked: true },
      { label: '在测', checked: false },
      { label: '检毕', checked: false },
      { label: '留样', checked: false }
    ],
    date: '2025-05-01'
  })
});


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

// watch(() => props.content, async (content) => {
//   renderCode(content);
// }, { immediate: true });


const renderCode = async (content: string) => {
  // if (barcodeCanvas.value) {
  //   JsBarcode(barcodeCanvas.value, content, {
  //     format: 'CODE128',
  //     lineColor: '#000',
  //     width: 2,
  //     height: 60,
  //     displayValue: false
  //   });
  // }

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

  debugger
  const canvas = await html2canvas(el, {
    backgroundColor: '#ffffff',
    width: widthPx,
    height: heightPx,
    scale: 2,
    useCORS: true,
  });

  return await new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('无法生成 PNG Blob'));
    }, 'image/png');
  });
};

const handlePrintLabel = async () => {
  try {
    const el = document.getElementById('div_print');
    if (!el) throw new Error('找不到打印区域 #div_print');

    const blob = await renderElementToHighResBlob(el, 50, 30, 203);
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
