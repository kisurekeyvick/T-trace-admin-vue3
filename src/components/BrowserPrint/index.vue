<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title || '打印'" 
    width="500"
    @close="cancel"
  >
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
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button :disabled="!selectedUid" type="primary" @click="handlePrintLabel">打印标签</el-button>
      </div>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import BrowserPrintService from '@/utils/browserPrint';

/** 传入参数 */
const props = defineProps<{
  title?: string;
  content: string; // 条码 ID
}>();

const emit = defineEmits(['close', 'complete']);

const dialogVisible = ref(true);
const deviceList = ref<any[]>([]);
const selectedUid = ref<string>('');

/** 关闭弹窗 */
const cancel = () => {
  emit('close');
};

/** 获取并初始化打印设备列表 */
const getPrintDeviceList = async () => {
  try {
    await BrowserPrintService.init();
    const list = BrowserPrintService.getDevices();
    deviceList.value = list;
    // 默认选择设备（并确保服务中也选中）
    if (list.length > 0) {
      selectedUid.value = list[0].uid;
      BrowserPrintService.selectDeviceByUid(list[0].uid);
    }
  } catch (e) {
    ElMessage.error('加载打印设备失败，请检查驱动或USB连接');
  }
};

/** 监听选中设备变更，更新服务中的当前设备 */
watch(selectedUid, (uid) => {
  if (uid) {
    BrowserPrintService.selectDeviceByUid(uid);
  }
});

/** 打印动作 */
const handlePrintLabel = async () => {
  try {
    await BrowserPrintService.printLabelById(props.content,true);
    ElMessage.success('打印成功');
    emit('complete');
    cancel();
  } catch (e) {
    console.error('打印失败详情：', e);
    ElMessage.error('打印失败，请确认打印机状态或连接是否正常');
  }
};

onMounted(() => {
  getPrintDeviceList();
});
</script>

<script lang="ts">
export default {
  name: 'BrowserPrint',
};
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
