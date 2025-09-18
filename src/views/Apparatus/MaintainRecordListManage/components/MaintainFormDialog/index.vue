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
              @close="handleDeviceAction('clear')"
            >{{ deviceInfo?.name }}</el-tag>
          </template>

          <el-button 
            class="elTagTaskItem-editBtn"
            type="primary" 
            plain
            size="small"
            :icon="EditPen"  
            circle
            @click="handleDeviceAction('choose')"
          />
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
              @close="handleOperatorAction('clear')"
            >{{ operatorInfo?.nickname }}</el-tag>
          </template>

          <el-button 
            class="elTagTaskItem-editBtn"
            type="primary" 
            plain
            size="small"
            :icon="EditPen"  
            circle
            @click="handleOperatorAction('choose')"
          />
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
        @close="handleDeviceAction('close')"
        @complete="handleCompleteChooseInstrumentDialog"
      />
    </template>

    <template v-if="chooseOperatorProps.show">
      <ChooseUserDialog 
        :title="chooseOperatorProps.title"
        :choosedPerson="chooseOperatorProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        :searchParams="{
            deptId: userStore.getUser.deptId
        }"
        @close="handleOperatorAction('close')"
        @complete="handleCompleteChooseUserDialog"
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
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import InstrumentChooseDialog from '@/views/Apparatus/ArchiveFile/InstrumentListManage/components/InstrumentChooseDialog/index.vue';
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import { cloneDeep, omit, pick } from 'lodash-es';
import { useUserStore } from '@/store/modules/user';
import { getInitFormData } from './config';
import type { IFormData } from './config';

const message = useMessage();
const userStore = useUserStore();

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
  choosedPerson: any[],
}>({
  show: false,
  title: '',
  choosedPerson: [],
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
 * @desc 针对仪器操作
 */
const handleDeviceAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清除选择的仪器 */
    deviceInfo.value = null;
  } else if (action === 'choose') {
    /** 开始选择仪器 */
    chooseDeviceProps.value = {
      show: true,
      title: '设备选择',
      choosedInstrument: cloneDeep(deviceInfo.value)
    };
  } else if (action === 'close') {
    /** 取消选择仪器 */
    chooseDeviceProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成仪器选择
 */
const handleCompleteChooseInstrumentDialog = (selectDeviceInfo) => {
  handleDeviceAction('close');
  deviceInfo.value = cloneDeep(selectDeviceInfo);
}

/**
 * @function
 * @desc 针对操作人员操作
 */
const handleOperatorAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 删除操作人员 */
    operatorInfo.value = null;
  } else if (action === 'choose') {
    /** 选择操作人员 */
    chooseOperatorProps.value = {
      show: true,
      title: '操作人员选择',
      choosedPerson: operatorInfo.value ? [cloneDeep(operatorInfo.value)] : [],
    };
  } else if (action === 'close') {
    /** 取消选择操作人员 */
    chooseOperatorProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成业务人员选择
 */
const handleCompleteChooseUserDialog = (list) => {
  handleOperatorAction('close');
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