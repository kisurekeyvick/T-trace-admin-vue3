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
      :label-width="90"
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
        <el-form-item label="型号规格:" prop="code">
          <span>{{ deviceInfo.modelNumber }}</span>
        </el-form-item>
        <el-form-item label="仪器编号:" prop="code">
          <span>{{ deviceInfo.code }}</span>
        </el-form-item>
      </template>

      <el-form-item label="操作人:" prop="operateUserId">
        <div class="">
          <template v-if="operatorInfo">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="handleDeleteOperator()"
            >{{ operatorInfo?.nickname }}</el-tag>
          </template>

          <el-button 
            class="elTagTaskItem-editBtn"
            type="primary" 
            plain
            size="small"
            :icon="EditPen"  
            circle
            @click="handleChooseOperator()"
          />

          <!-- <span @click="handleChooseOperator()">
            <template v-if="operatorInfo">
              <el-button type="info" :icon="EditPen" circle />
            </template>
            <template v-else>
              <el-button type="info" :icon="Plus" circle />
            </template>
          </span> -->
        </div>
      </el-form-item>

      <el-form-item label="保养时间:" prop="maintainTime">
        <el-date-picker
          v-model="formData.maintainTime"
          type="date"
          placeholder="请选择时间"
        />
      </el-form-item>
      <el-form-item label="保养内容:" prop="maintainContent">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.maintainContent"
          placeholder="请输入维修内容"
          clearable
        />
      </el-form-item>
      <el-form-item label="备注:" prop="remark">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.remark"
          placeholder="请输入维修内容"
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

    <template v-if="chooseOperatorProps.show">
      <ChooseStaffDialog 
        :title="chooseOperatorProps.title"
        :choosedPersonList="chooseOperatorProps.choosedPersonList"
        :min="1"
        :max="1"
        @close="handleCloseChooseStaff"
        @complete="handleCompleteChooseStaff"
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
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/apparatus/maintain/index';
import ChooseStaffDialog from '@/views/Task/LaunchTask/components/ChooseStaffDialog/index.vue';
import InstrumentChooseDialog from '@/views/Apparatus/InstrumentListManage/components/InstrumentChooseDialog/index.vue';
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import { cloneDeep, debounce, omit, pick } from 'lodash-es';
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
const chooseDeviceProps = ref<{
  show: boolean
  title: string
  choosedInstrument: any,
}>({
  show: false,
  title: '',
  choosedInstrument: null,
});

/** 当前选择的操作员 */
const operatorInfo = ref<any>(null);
/** 选择采样员弹窗 */
const chooseOperatorProps = ref<{
  show: boolean
  title: string
  choosedPersonList: any[],
}>({
  show: false,
  title: '',
  choosedPersonList: [],
}); 

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  maintainTime: [{  required: true, message: '请选择保养时间', trigger: 'blur' }],
  maintainContent: [{  required: true, message: '请输入保养内容', trigger: 'blur' }],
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
    /** 更新选择的人员 */
    operatorInfo.value = {
      nickname: record.operateUserName,
      id: record.operateUserId
    };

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
        'maintainTime', 'maintainContent', 'remark'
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
 * @desc 选择操作人员
 */
const handleChooseOperator = () => {
  chooseOperatorProps.value = {
    show: true,
    title: '操作人员选择',
    choosedPersonList: operatorInfo.value ? [cloneDeep(operatorInfo.value)] : [],
  };
}

/**
 * @function
 * @desc 删除业务员
 */
const handleDeleteOperator = () => {
  operatorInfo.value = null
}

/**
 * @function
 * @desc 取消选择业务员
 */
const handleCloseChooseStaff = () => {
  chooseOperatorProps.value.show = false;
}

/**
 * @function
 * @desc 完成业务人员选择
 */
const handleCompleteChooseStaff = (list) => {
  handleCloseChooseStaff();
  operatorInfo.value = list[0];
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

  if (!operatorInfo.value) {
    message.warning('请选择操作人');
    return;
  }

  formRef?.value?.validate().then(res => {
    const { maintainTime } = formData.value;
    const timePayload = {
      maintainTime: dayjs(maintainTime).valueOf(),
      operateUserId: operatorInfo.value.id
    };

    const useApi = props.action === 'add' ? apis.createMaintain({
      ...omit(formData.value, [ 'maintainTime' ]),
      ...timePayload,
      instrumentId: deviceInfo.value.id
    }) : apis.updateMaintain({
      ...omit(formData.value, [ 'maintainTime' ]),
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
  })
}

onMounted(() => {

})
</script>
<script lang="ts">
export default { name: 'MaintainFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>