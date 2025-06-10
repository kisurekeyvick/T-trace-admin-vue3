<template>
  <div class="ScanDeciceCode">
    <div class="formItem">
      <span class="formItem-label">仪器编号:</span>
      <el-input 
        v-model="formData.deviceCode"
        clearable
        placeholder="请使用扫码枪输入仪器设备编号"
        class="!w-300px"
      /> 
    </div>

    <div class="deviceList">
      <template v-for="(device, index) in deviceList" :key="device.code">
        <div 
          class="deviceItem"
          :class="[
            device.isError ? 'isError' : ''
          ]"
        > 
          <template v-if="device.loading">
            <div class="loadingDeviceItem" v-loading="true">
              <span class="device-label">仪器编号：</span>
              <span class="device-value">{{ device.code }}</span>
            </div>
          </template>
          <template v-else-if="device.isError">
            <div class="errorDeviceItem">
              <div class="device-attr">
                <span class="device-label">仪器编号：</span>
                <span class="device-value">{{ device.code }}</span>
              </div>
              <el-divider direction="vertical" />
              <div class="device-attr error">
                <span class="device-label">原因：</span>
                <span class="device-value">{{ device.msg }}</span>
              </div>
              <div class="device-delete">
                <el-button type="danger" :icon="Delete" circle @click="deleteDevice(index)" />
              </div>
            </div>
          </template>
          <template v-else>
            <div class="contentDeviceItem">
              <div class="device-attr">
                <span class="device-label">仪器名称：</span>
                <span class="device-value">{{ device.name }}</span>
              </div>
              <el-divider direction="vertical" />
              <div class="device-attr">
                <span class="device-label">仪器编号：</span>
                <span class="device-value">{{ device.code }}</span>
              </div>
              <el-divider direction="vertical" />
              <div class="device-attr">
                <span class="device-label">型号规格：</span>
                <span class="device-value">{{ device.modelNumber }}</span>
              </div>
              <el-divider direction="vertical" />
              <div class="device-attr">
                <span class="device-label">检定：</span>
                <span class="device-value">{{ device.verificationAttributeFormat }}</span>
              </div>
              <div class="device-delete">
                <el-button type="danger" :icon="Delete" circle @click="deleteDevice(index)" />
              </div>
            </div>
          </template>
        </div>
      </template>
      <template v-if="deviceList.length === 0">
        <el-empty>
          <template #description>
            <span class="empty-description">
              请使用扫码枪扫描仪器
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
import { Delete } from '@element-plus/icons-vue';
import * as InstrumentApis from '@/api/apparatus/instrument/index';
import { debounce } from "lodash-es";
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage, ElMessageBox } from 'element-plus';
import { IOptions, getCheckTypeOptionsList } from '@/views/Apparatus/ArchiveFile/InstrumentListManage/config';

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

/** 检定选项 */
const checkTypeOptions = ref<IOptions>(getCheckTypeOptionsList());

/** 设备列表 */
const deviceList = ref<any[]>([]);

const emit = defineEmits(['pre', 'next']);

/**
 * @function
 * @desc 加载设备信息
 */
const loadDeviceInfo = (deviceCode: string) => {
  const targetIndex = deviceList.value.findIndex(i => i.code === deviceCode);

  InstrumentApis.getInstrument({
    code: deviceCode
  }).then(res => {
    if (res) {    
      const oldData = deviceList.value[targetIndex];
      const checkTypeTarget = checkTypeOptions.value.find(i => Number(i.value) === Number(res.verificationAttribute));
      deviceList.value[targetIndex] = {
        ...oldData,
        ...res,
        loading: false,
        verificationAttributeFormat: checkTypeTarget ? checkTypeTarget.label : '',
      };
    } else {
      const oldData = deviceList.value[targetIndex];
      deviceList.value[targetIndex] = {
        ...oldData,
        isError: true,
        loading: false,
        msg: '未找到对应设备信息，请联系管理员'
      };
    }
  }).catch((err: any) => {
    const oldData = deviceList.value[targetIndex];
    deviceList.value[targetIndex] = {
      ...oldData,
      isError: true,
      loading: false,
      msg: err.message
    };
  });
}

/**
 * @function
 * @desc 删除设备
 */
const deleteDevice = (index: number) => {
  deviceList.value.splice(index, 1);
}

// const debounceKeydown = debounce((event) => {
//   const value = event.target.value;
//   console.log('event', event)
//   // formData.deviceCode = value;
//   if (event.key === 'Enter' && value) {
//     const index = deviceList.value.find(item => item.code === value);
//     if (index > -1) {
//       /** 重复扫描 */
//       ElMessageBox.confirm('设备重复扫码，是否重新覆盖？', '提示', {
//         confirmButtonText: '确 认',
//         cancelButtonText: '取 消'
//       }).then(() => {
//         deviceList.value.splice(index, 1);
//         deviceList.value.unshift({
//           code: value,
//           loading: true
//         });
//         loadDeviceInfo(value);
//       }).catch(() => {})
//     } else {
//       /** 非重复扫描 */
//       deviceList.value.unshift({
//         code: value,
//         loading: true
//       });
//       loadDeviceInfo(value);
//     }

//     formData.deviceCode = '';
//   }
// }, 100);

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