<template>
    <div class="PaymentRegisterFormPage" v-loading="loading">
        <!-- 付款登记表单 -->
        <PaymentRegisterFormPage 
            :title="title"
            :action="actionRef"
            :readable="disable"
            :inBpmnView="businessKey ? true : false"
            ref="formRef"
            >
            <!-- 【财务部】【付款登记】 -->
            <!-- <template #FinanceForm>
                <template v-if="financeFormProps.show">
                <el-divider content-position="left">财务付款登记</el-divider>
                <div class="FormBox">
                    <FinancePaymentForm 
                    :action="financeFormProps.action"
                    @complete="handleFinanceFormSubmit"
                    ref="financeFormRef"
                    />
                </div>
                </template>
            </template> -->
        </PaymentRegisterFormPage>

            <!-- 非bpmn流程下，才能展示 -->
        <div class="footer" v-if="!businessKey">
            <el-button @click="handleCancel" class="big-btn">{{ disable ? '返回' : '取消' }}</el-button>
            
            <template v-if="actionRef !== 'view'">
                <!-- 普通编辑  保存并发起审批 -->
                <el-button @click="handleSaveForm('audit')" class="big-btn" type="primary">保存</el-button>
            </template>
        </div>
    </div>
</template>
<script lang="ts" setup>
/** 流程相关信息 */
import { BpmnProcessDefinitionKeyEnum, BpmnSealApplicationStepEnum,
  BpmnProcessList, BpmnFinancePaymentStepEnum
} from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import * as ProcessInstanceApi from '@/api/bpm/processInstance';
import { NodeType, CandidateStrategy } from '@/components/SimpleProcessDesignerV2/src/consts';
/** 业务信息 */
import PaymentRegisterFormPage from './components/PaymentRegisterApplyForm/index.vue';
import * as apis from '@/api/sale/paymentRegister/index';
import { buildTitle } from './config';
import { cloneDeep } from 'lodash-es';

const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  /** 表单ID */
  businessKey?: string
  queryInfo: {
    id: string
    taskId: string
    processDefinitionKey: BpmnProcessDefinitionKeyEnum | ''
  }
  /** 流程实例 */
  processDetail: any
  activityNodes: ProcessInstanceApi.ApprovalNodeInfo[]
}>();

/** 新增/编辑 */
const formRef = ref();
const actionRef = ref<'add' | 'edit' | 'view'>('add');
const formIdRef = ref<string>('');
const title = ref<string>('');
const disable = ref<boolean>(true);
const loading = ref<boolean>(false);
const cacheFormData = ref();

/** 流程信息 */
const processFinish = ref<boolean>(true);

/** 
 * @desc 财务审批参数配置信息
 */
 const financeFormRef = ref();
const financeFormProps = ref<{
  /**
   * @desc 
   * 页面处于bpm/process-instance/detail 才会展示
   */
  show: boolean
  /** @desc 
   * 处于流程中，并且是财务审核，才能进行编辑
   * 如果流程结束了，action会被设置为view
   */
  action: 'edit' | 'view' | ''
}>({
  show: false,
  action: ''
});

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  history.go(-1);
}

/**
 * @function
 * @desc 保存
 */
const handleSaveForm = async (status?: string) => {
  const formData = await formRef?.value.onGetFormData();
  loading.value = true;
  const useApi = actionRef.value === 'add' ? 
    apis.createPaymentRegister(formData) :
    apis.updatePaymentRegister({
      ...formData,
      id: formRef.value
    });

  useApi.then(res => {
    // if (res && status === 'audit') {
    if (res) {
      // message.success('发起审核成功');
      message.success('保存成功');
      handleCancel();
    }
  }).finally(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 加载表单数据
 */
 const laodFormData = () => {
  if (formIdRef.value) {
    return new Promise((resolve) => {
      loading.value = true;
      apis.getPaymentRegisterDetail(formIdRef.value).then(res => {
        if (res) {
          cacheFormData.value = cloneDeep(res);
          formRef.value.onInitFormData(res);

          resolve('')
        }
      }).finally(() => {
        loading.value = false;
      });
    })
  } else {
    return Promise.reject('');
  }
}

/**
 * @function
 * @desc 财务部提交付款
 */
 const handleFinanceFormSubmit = (formData: any) => {
  loading.value = true;
  apis.updatePaymentRegisterByFinance({
    ...formData,
    id: Number(formIdRef.value)
  }).then((res) => {
    if (res) {
      message.success('保存成功');
    }
  }).finally(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 合同详情/编辑的参数获取
 */
 const updateQueryParamsByRouter = () => {
  const { query } = router.currentRoute.value;
  const { action, formId } = query as any;
  formIdRef.value = formId || '';
  actionRef.value = action || 'add';
  disable.value = ['view'].includes(actionRef.value);

  if (action === 'view') {
    financeFormProps.value = { show: true, action: 'view' };
  }
}

/**
 * @function
 * @desc 应用于bpmn流程合同单预览
 */
const updateQueryParmasByProps = () => {
  const businessKey = props.businessKey;
  actionRef.value = 'view';
  disable.value = true;
  formIdRef.value = businessKey || '';

  const todoTask = props?.processDetail?.todoTask;
  if (todoTask) {
    const { taskDefinitionKey } = todoTask;
    const inProcessStep = taskDefinitionKey === BpmnFinancePaymentStepEnum.PaymentProcessing;
    if (inProcessStep) {
      /** 财务审核，展示且能够编辑 */
      financeFormProps.value = { show: true, action: 'edit' };
    } else {
      /** 非财务审核，则不展示 */
      financeFormProps.value = { show: false, action: '' };
    }
  } else {
    /** 流程已经走完 */
    financeFormProps.value = { show: true, action: 'view' };
  }
}

const updateQueryParams = () => {
  if (props.businessKey) {
    updateQueryParmasByProps();
  } else {
    updateQueryParamsByRouter();
    title.value = buildTitle(actionRef.value);
  }
}

onMounted(() => {
  updateQueryParams();
  laodFormData().then(() => {
    if (financeFormProps.value.show) {
      financeFormRef.value.onInitFormData(cacheFormData.value);
    }
  })
})
</script>
<script lang="ts">
export default { name: 'PaymentRegisterFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>