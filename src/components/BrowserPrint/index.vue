<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title || '打印'" 
    width="500"
    @close="cancel()"
  >
    <p>{{ JSON.stringify(deviceList) }}</p>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :disabled="deviceList.length === 0" type="primary" @click="print()">打印</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import BrowserPrintService from '@/utils/browserPrint';

const BrowserPrint = new BrowserPrintService();

/** 传递的参数 */
const props = defineProps<{
  title?: string
  content: string
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 打印设备 */
const deviceList = ref<any[]>([])

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
  emit('close');
}

const getPrintDevicelist = () => {
  BrowserPrint.refoundDevice().then(res => {
    deviceList.value = res;
  })
}

const print = () => {
  BrowserPrint.sendPrintTxt({
    selectedDevice: deviceList[0],
    content: props.content
  })
}

onMounted(() => {
  getPrintDevicelist();
})
</script>
<script lang="ts">
export default { name: 'BrowserPrint' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>