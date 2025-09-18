<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="850"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="90px"
      v-loading="formProps.loading"
    >
      <el-form-item label="组长:" required>
        <template v-if="chooseUserRef">
          <el-tag 
            class="elTagTaskItem"
            type="success"
            closable
            @close="handleUserAction('clear')"
          >{{ chooseUserRef?.nickname }}</el-tag>
        </template>

        <el-button 
          class="elTagTaskItem-editBtn"
          type="primary" 
          plain
          size="small"
          :icon="EditPen"  
          circle
          @click="handleUserAction('choose')"
        />
      </el-form-item>
      <el-form-item label="仪器选择:" required>
        <template v-if="Array.isArray(chooseInstrumentRef) && chooseInstrumentRef.length > 0">
          <template v-for="(instrument, index) in chooseInstrumentRef" :key="index">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="handleInstrumentAction('clear', index)"
            >{{ instrument?.name }} <el-divider direction="vertical" /> {{ instrument?.modelNumber }}</el-tag>
          </template>
        </template>

        <el-button 
          class="elTagTaskItem-editBtn"
          type="primary" 
          plain
          size="small"
          :icon="EditPen"  
          circle
          @click="handleInstrumentAction('choose')"
        />
      </el-form-item>
      <el-form-item label="备注:" prop="remark">
        <el-input 
          v-model="formData.remark"
          :rows="5"
          type="textarea"
          clearable
          placeholder="请输入备注"
        />
      </el-form-item>

      <!-- <el-form-item label="释放备注:" prop="releaseRemark">
        <el-input 
          v-model="formData.releaseRemark"
          :rows="5"
          type="textarea"
          clearable
          placeholder="请输入备注"
        />
      </el-form-item> -->
    </el-form>  

    <template v-if="chooseUserProps.show">
      <ChooseUserDialog 
        :title="chooseUserProps.title"
        :choosedPerson="chooseUserProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        :searchParams="{
          deptId: userStore.getUser.deptId
        }"
        @close="handleUserAction('close')"
        @complete="handleCompleteChooseUserDialog"
      />
    </template>

    <template v-if="chooseInstrumentProps.show">
      <InstrumentChooseDialog
        :title="chooseInstrumentProps.title"
        :choosedInstrument="chooseInstrumentProps.choosedInstrument"
        :multiple="true"
        :range="{ min: 1, max: Infinity }"
        @close="handleInstrumentAction('close')"
        @complete="handleCompleteInstrumentChooseDialog"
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
import * as apis from '@/api/sample/plan/index';
import { Plus, EditPen } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import InstrumentChooseDialog from '@/views/Apparatus/ArchiveFile/InstrumentListManage/components/InstrumentChooseDialog/index.vue';
import { useUserStore } from '@/store/modules/user'
import type { IFormData } from './config';
import { getInitFormData } from './config';
const message = useMessage();

const userStore = useUserStore()

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
}>();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** 组长人员信息 */
const chooseUserRef = ref<any>(null);
/** 组长人员弹窗 */
const chooseUserProps = ref<{
  show: boolean
  title: string
  choosedPerson: any[],
}>({
  show: false,
  title: '',
  choosedPerson: [],
});

/** 当前选择的仪器设备 */
const chooseInstrumentRef = ref<any[]>([]);
/** 选择仪器弹窗 */
const chooseInstrumentProps  = ref<{
  show: boolean
  title: string
  choosedInstrument: any[],
}>({
  show: false,
  title: '',
  choosedInstrument: [],
})

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 针对保管人员选择
 */
const handleUserAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的人员 */
    chooseUserRef.value = null;
  } else if (action === 'choose') {
    /** 人员选择 */
    chooseUserProps.value = {
      show: true,
      title: '保管人员选择',
      choosedPerson: chooseUserRef.value ? [chooseUserRef.value] : [],
    };
  } else if (action === 'close') {
    /** 关闭人员选择 */
    chooseUserProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择保管人员
 */
const handleCompleteChooseUserDialog = (list) => {
  handleUserAction('close');
  const target = list[0];
  chooseUserRef.value = {
    ...target,
    useDepartment: target.deptId,
    useDepartmentName: target.deptName,
    custodianUserIds: target.id
  };
}

/**
 * @function
 * @desc 针对仪器设备选择
 */
const handleInstrumentAction = (action: 'clear' | 'choose' | 'close', index?: number) => {
  if (action === 'clear') {
    /** 删除某个仪器设备 */
    chooseInstrumentRef.value.splice(index!, 1);
  } else if (action === 'choose') {
    /** 仪器设备选择 */
    chooseInstrumentProps.value = {
      show: true,
      title: '选择仪器设备',
      choosedInstrument: chooseInstrumentRef.value,
    };
  } else if (action === 'close') {
    /** 关闭仪器设备选择 */
    chooseInstrumentProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择仪器设备
 */
const handleCompleteInstrumentChooseDialog = (list) => {
  handleInstrumentAction('close');
  chooseInstrumentRef.value = list;
}

/**
 * @function
 * @desc 获取详情
 */
const getDetail = () => {
  apis.getSamplePlan({
    id: props.record.samplingPlanId
  }).then(res => {
    if (res) {
      const { instruments, groupLeaderUserId, groupLeaderUserName, remark } = res;
      chooseInstrumentRef.value = instruments;
      chooseUserRef.value = {
        nickname: groupLeaderUserName,
        id: groupLeaderUserId
      };
      formData.value.remark = remark;
    }
  })
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {
  if (chooseInstrumentRef.value.length === 0) {
    message.warning('请选择至少一个仪器');
    return;
  }

  if (!chooseUserRef.value) {
    message.warning('请选择组长');
    return;
  }

  const { id, samplingPlanId } = props.record;
  const payload = {
    entrustContractId: id,
    ...props.action === 'edit' && {
      id: samplingPlanId
    },
    managerUserId: userStore.getUser.id,
    instrumentIds: chooseInstrumentRef.value.map(i => i.id).join(','),
    groupLeaderUserId: chooseUserRef.value.id,
    ...formData.value
  };

  const useApi = props.action === 'add' ? apis.createSamplePlan({
    ...payload,
  }) : apis.updateSamplePlan({
    ...payload
  })

  useApi.then(res => {
    if (res) {
      message.success('保存成功');
      emit('complete');
    }
  });
}

onMounted(() => {
  if (props.action === 'edit') {
    getDetail();
  }
})
</script>
<script lang="ts">
export default { name: 'EntrustSamplePlanDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>