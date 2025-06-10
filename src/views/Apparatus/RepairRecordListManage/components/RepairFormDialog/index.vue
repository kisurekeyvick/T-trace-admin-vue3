<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :label-width="110"
      v-loading="formProps.loading"
    >
      <el-form-item label="仪器名称:" prop="name">
        <div class="">
          <template v-if="deviceInfo">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="handleClearDevice()"
            >{{ deviceInfo?.name }}</el-tag>
          </template>

          <el-button 
            class="elTagTaskItem-editBtn"
            type="primary" 
            plain
            size="small"
            :icon="EditPen"  
            circle
            @click="handleChooseDevice()"
          />

          <!-- <span @click="handleChooseDevice()">
            <template v-if="deviceInfo">
              <el-button type="info" :icon="EditPen" circle />
            </template>
            <template v-else>
              <el-button type="info" :icon="Plus" circle />
            </template>
          </span> -->
        </div>
      </el-form-item>

      <template v-if="deviceInfo">
        <el-form-item label="型号规格:" prop="modelNumber">
          <span>{{ deviceInfo.modelNumber }}</span>
        </el-form-item>
        <el-form-item label="仪器编号:" prop="code">
          <span>{{ deviceInfo.code }}</span>
        </el-form-item>
      </template>

      <el-form-item label="问题发现时间:" prop="problemDiscoveryTime">
        <el-date-picker
          v-model="formData.problemDiscoveryTime"
          type="date"
          placeholder="请选择时间"
        />
      </el-form-item>
      <el-form-item label="问题描述:" prop="problemDescription">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.problemDescription"
          placeholder="请输入问题描述"
          clearable
        />
      </el-form-item>
      <el-form-item label="维修结束时间:" prop="maintenanceEndTime">
        <el-date-picker
          v-model="formData.maintenanceEndTime"
          type="date"
          placeholder="请选择时间"
        />
      </el-form-item>
      <el-form-item label="维修内容:" prop="maintenanceContent">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.maintenanceContent"
          placeholder="请输入维修内容"
          clearable
        />
      </el-form-item>
      <el-form-item label="备注:" prop="remark">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.remark"
          placeholder="请输入备注"
          clearable
        />
      </el-form-item>
    </el-form>

    <template v-if="chooseDeviceProps.show">
      <InstrumentChooseDialog
        :title="chooseDeviceProps.title"
        :choosedInstrument="chooseDeviceProps.choosedInstrument"
        @close="handleCloseInstrumentChoose"
        @complete="handleCompleteInstrumentChoose"
      />
    </template>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { type FormInstance, type FormRules } from 'element-plus';
import * as apis from '@/api/apparatus/repair/index';
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import { cloneDeep, debounce, omit, pick } from 'lodash-es';
import InstrumentChooseDialog from 'import InstrumentChooseDialog from '@/views/Apparatus/ArchiveFile/InstrumentListManage/components/InstrumentChooseDialog/index.vue';';
import { getInitFormData } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 当前选择的仪器设备 */
const deviceInfo = ref<any>(null);
/** 选择仪器弹窗 */
const chooseDeviceProps  = ref<{
  show: boolean
  title: string
  choosedInstrument: any,
}>({
  show: false,
  title: '',
  choosedInstrument: null,
})

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  problemDescription: [{  required: true, message: '请输入问题描述', trigger: 'blur' }],
  problemDiscoveryTime: [{  required: true, message: '请选择问题发现时间', trigger: 'blur' }],
  maintenanceContent: [{  required: true, message: '请输入维修内容', trigger: 'blur' }],
  maintenanceEndTime: [{  required: true, message: '请选择结束时间', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/**
 * @function
 * @desc 清空选择的设备
 */
const handleClearDevice = () => {
  deviceInfo.value = null;
}

/**
 * @function
 * @desc 选择设备
 */
const handleChooseDevice = () => {
  chooseDeviceProps.value = {
    show: true,
    title: '设备选择',
    choosedInstrument: cloneDeep(deviceInfo.value)
  };
}

watch(() => props.record, (record: any) => {
  if (record) {
    const { instrument } = record;
    if (instrument) {
      /** 更新设备选择信息 */
      deviceInfo.value = {
        ...instrument
      };
    }
    //@ts-ignore
    formData.value = {
      ...pick(record, [
        'problemDiscoveryTime', 'problemDescription',
        'maintenanceEndTime', 'maintenanceContent', 'remark'
      ]),
    };
  }
}, { immediate: true })

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 关闭选择仪器
 */
const handleCloseInstrumentChoose = () => {
  chooseDeviceProps.value.show = false
}

/**
 * @function
 * @desc 完成仪器选择
 */
const handleCompleteInstrumentChoose = (selectDeviceInfo) => {
  handleCloseInstrumentChoose();
  deviceInfo.value = cloneDeep(selectDeviceInfo);
}

/**
 * @function
 * @desc 表单提交
 */
const submit = () => {
  if (!deviceInfo.value) {
    message.warning('请选择仪器设备');
    return;
  }

  formRef?.value?.validate().then(res => {
    const { problemDiscoveryTime, maintenanceEndTime } = formData.value;
    const timePayload = {
      problemDiscoveryTime: dayjs(problemDiscoveryTime).valueOf(),
      maintenanceEndTime: dayjs(maintenanceEndTime).valueOf(),
    };

    const useApi = props.action === 'add' ? apis.createRepair({
      ...omit(formData.value, [ 'problemDiscoveryTime', 'maintenanceEndTime' ]),
      ...timePayload,
      instrumentId: deviceInfo.value.id
    }) : apis.updateRepair({
      ...omit(formData.value, [ 'problemDiscoveryTime', 'maintenanceEndTime' ]),
      ...timePayload,
      instrumentId: deviceInfo.value.id,
      id: props.record.id
    });

    useApi.then(res => {
      if (res) {
        message.success('保存成功');
        emit('complete');
      }
    });
  });
}

onMounted(() => {

})
</script>
<script lang="ts">
export default { name: 'RepairFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>