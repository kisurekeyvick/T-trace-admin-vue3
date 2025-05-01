<template>
  <Dialog v-model="dialogVisible" :title="title || '预览打印标签'" width="800" @close="cancel">
    <el-form label-width="80px">
      <el-form-item label="打印机">
        <el-select v-model="selectedUid" placeholder="请选择打印机">
          <el-option v-for="device in deviceList" :key="device.uid" :label="device.name" :value="device.uid" />
        </el-select>
      </el-form-item>

      <el-form-item label="标签预览">
        <div id="div_print"
          style="width: 640px; height: 480px; border: 1px solid #cccccc; background: white; padding: 8px; color:black; font-size: 20px; font-family: 'Microsoft YaHei', 'SimHei', sans-serif;">
          <table style="width: 100%; height: 100%; border: 3px solid #000;   border-collapse: collapse; ">
            <tbody style="border: 2px solid #000;">
              <tr>
                <td colspan="2"
                  style="text-align: center; font-size: 34px; font-weight: 400;  font-family: 'SimHei'; border: 1px solid #000; letter-spacing: 3px;">
                  {{ data.company }}</td>
              </tr>
              <tr style="height: 50px;">
                <td style="
    border: 1px solid #000;
    padding: 4px;
    width: 380px;
    height: 50px;
    box-sizing: border-box;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
    position: relative;
  ">
                  <div style="
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: calc(100% - 8px);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    ">
                    样品编号: {{ data.sampleCode }}
                  </div>
                </td>
                <td style="
    border: 1px solid #000;
    padding: 4px;
    height: 50px;
    box-sizing: border-box;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
    position: relative;
  ">
                  <div style="
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: calc(100% - 8px);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    ">
                    {{ data.sampleType }}
                  </div>
                </td>
              </tr>

              <tr style="height: 50px !important; max-height: 50px !important;">
                <td style="
    border: 1px solid #000; 
    padding: 4px; 
    height: 50px !important;
    max-height: 50px !important;
    min-height: 50px !important;
    box-sizing: border-box;
    white-space: nowrap;
    overflow: hidden; 
    text-overflow: ellipsis;
    vertical-align: middle;
    position: relative;
  ">
                  <div style="
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: calc(100% - 8px);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    ">
                    测点(频次): {{ data.point }}
                  </div>
                </td>
                <td style="
    border: 1px solid #000; 
    padding: 4px;
    height: 50px !important;
    max-height: 50px !important;
    min-height: 50px !important;
    box-sizing: border-box;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
    position: relative;
  ">
                  <div style="
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: calc(100% - 8px);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    ">
                    固定剂: {{ data.fixative }}
                  </div>
                </td>
              </tr>

              <tr>
                <!-- 因子列 -->
                <td style="
                  border: 1px solid #000;
                  padding: 4px;
                  height: 220px;     
                  vertical-align: center;
                  overflow: hidden;   /* 超出不显示 */
                ">
                  <p style="
                  margin: 0;
                  font-size: 13pt;
                  line-height: 1.2em;
                  max-height: 220px;   
                  /* overflow: hidden; */
                ">
                    因子：{{ data.factor }}
                  </p>
                </td>
                <td style="display: flex; flex-direction: column; align-items: center; gap: 0.5px;">
                  <canvas ref="qrcodeCanvas" style="height: 200px;"></canvas>
                  <span style="font-size: 14pt;">{{ data.qrcodeText }}</span>
                </td>
              </tr>
              <tr>
                <td colspan="2" style="border: 1px solid #000; padding-left: 4px;">
                  样品状态：
                  <span v-for="state in data.statusList" :key="state.label"
                    style="display: inline-block; margin-right: 16px;">
                    <input type="checkbox" :checked="state.checked" /> {{ state.label }}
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
    factor: '低浓度颗粒物 低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物低浓度颗粒物',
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
      width: 200,
      margin: 1,
    });
  }
};


/**
 * 将 DOM 渲染为高分辨率 PNG Blob
 */
const renderElementToHighResBlob = async (
  el: HTMLElement
): Promise<Blob> => {

  const canvas = await html2canvas(el, {
    backgroundColor: '#ffffff',
    width: 640,
    height: 480,
    scale: 1,
    useCORS: true,
  });

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('无法生成 PNG Blob'));
    }, 'image/png');
  });

  return blob;
};


const handlePrintLabel = async () => {
  try {
    const el = document.getElementById('div_print');
    if (!el) throw new Error('找不到打印区域 #div_print');

    const blob = await renderElementToHighResBlob(el);


    const blobUrl = URL.createObjectURL(blob);
    await BrowserPrintService.printImageAsZpl(blobUrl);

    // [调试用]下载 Blob 到本地
    // const a = document.createElement('a');
    // a.href = blobUrl;
    // a.download = 'label.png'; // 下载文件名
    // a.click();
    URL.revokeObjectURL(blobUrl); // 释放 URL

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
