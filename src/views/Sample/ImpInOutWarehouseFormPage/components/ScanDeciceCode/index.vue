<template>
  <div class="ScanDeciceCode">
    <div class="formItem">
      <span class="formItem-label">仪器设备编号:</span>
      <el-input 
        v-model="formData.deviceCode"
        clearable
        placeholder="请扫码仪器设备"
        class="!w-300px"
        @keydown="debounceKeydown"
      /> 
    </div>

    <div class="deviceList">
      <template v-for="device in deviceList" :key="device.code">
        <div 
          class="deviceItem"
          :class="[
            device.loading ? 'loading' : '',
          ]"
        >
          {{ device.code }}
        </div>
      </template>
      <template v-if="deviceList.length === 0">
        <el-empty>
          <template #description>
            <span class="empty-description">
              请使用扫码枪扫码仪器
            </span>  
          </template>
        </el-empty>
      </template>
    </div>

    <div class="form-btnList">
      <el-button @click="handlePre">上一步</el-button>
      <el-button type="primary" @click="handleNext">下一步</el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { debounce } from "lodash-es";
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';

const formRef = ref<FormInstance>();
const formData = reactive<any>({
  deviceCode: '',
});
const formRule = reactive<FormRules<any>>({});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** 设备列表 */
const deviceList = ref<any[]>([]);

const emit = defineEmits(['pre', 'next']);

/**
 * @function
 * @desc 加载设备信息
 */
const loadDeviceInfo = (deviceCode: string) => {

}

const debounceKeydown = debounce((event) => {
  const value = event.target.value;
  console.log('event', event)
  // formData.deviceCode = value;
  if (event.key === 'Enter' && value) {
    const index = deviceList.value.find(item => item.code === value);
    if (index > -1) {
      /** 重复扫描 */
      ElMessageBox.confirm('设备重复扫码，是否重新覆盖？', '提示', {
        confirmButtonText: '确 认',
        cancelButtonText: '取 消'
      }).then(() => {
        deviceList.value.splice(index, 1);
        deviceList.value.unshift({
          code: value,
          loading: true
        });
        loadDeviceInfo(value);
      }).catch(() => {})
    } else {
      /** 非重复扫描 */
      deviceList.value.unshift({
        code: value,
        loading: true
      });
      loadDeviceInfo(value);
    }

    formData.deviceCode = '';
  }
}, 100);

const handlePre = () => {
  emit('pre');
}

const handleNext = () => {
  emit('next');
}

onMounted(() => {
})
</script>
<script lang="ts">
export default { name: 'ScanDeciceCode' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>